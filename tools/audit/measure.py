"""Measures the draft programme as built (run after npm run draft:build). Read only; prints JSON and a short summary.

Usage: python3 tools/audit/measure.py [--json FILE]"""
import json, os, re, sys
from collections import Counter, defaultdict

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
B = json.load(open(os.path.join(ROOT, "dist/draft-import/bundle.json"), encoding="utf-8"))
L = sorted(B["lessons"], key=lambda l: (l["stage_id"], l["order"])); EX = B["exercises"]; byid = {e["exercise_id"]: e for e in EX}
LEX = {k: [s["g"] for s in v] for k, v in (B["lexicon"].items() if isinstance(B["lexicon"], dict) else B["lexicon"])}
order = {l["lesson_id"]: i for i, l in enumerate(L)}
used = {l["lesson_id"]: [b["metadata"]["exercise_id"] for b in l["blocks"] if b["type"] == "exercise"] for l in L}
stim = lambda e: [a[7:] for a in (e.get("audio") or {}).get("stimulus", []) if a.startswith("aud-wd-")]
PRODUCE = {"build", "spell", "write", "write_sentence", "build_sentence"}


def answers(e):
    k = e.get("answer_key") or []
    if e["interaction"] in ("spell", "write_sentence", "build", "build_sentence"):
        return k
    o = {x["id"]: x.get("text", "") for x in e.get("options") or []}
    return [o.get(x, x) if isinstance(x, str) else str(x) for x in k]


def focus(e):
    """The word or letters the item is really about."""
    t = []
    if e.get("answer_word"): t.append(e["answer_word"])
    if (e.get("target") or {}).get("text"): t.append(e["target"]["text"])
    t += stim(e)
    if not t: t += [a for a in answers(e) if isinstance(a, str)]
    return tuple(sorted({x.lower().strip(" .?!,") for x in t if x}))


def chance(e):
    n = len(e.get("options") or [])
    if e["interaction"] in PRODUCE: return 0.0
    if e["interaction"] in ("pick_many",): return 1 / (2 ** n - 1) if n else 0
    if e["interaction"] in ("match", "tap_order"): return 0.05
    return 1 / n if n else 0.0


rows, leak, seen_words, first_try = [], Counter(), set(), []
taught, tested, tested_spell = {}, defaultdict(set), defaultdict(set)
for l in L:
    i = l["lesson_id"]; es = [byid[x] for x in used[i]]
    for g in l.get("new_graphemes") or []: taught.setdefault(g, i)
    prac = {focus(e) for e in es if e["phase"] != "assessment"}; pw = {w for f in prac for w in f}
    words = {w for b in l["blocks"] for w in re.findall(r"[a-z]+", json.dumps({k: b["metadata"].get(k) for k in ("words", "text", "items", "cards")}).lower())} | set(re.findall(r"[a-z]+", " ".join(str(b.get("body") or "") + " " + json.dumps(b.get("examples")) for b in l["blocks"]).lower()))
    test = [e for e in es if e["phase"] == "assessment"]
    for e in test:
        f = focus(e); leak["same" if f in prac else "word seen" if any(w in pw or w in words for w in f) else "new"] += 1
    for e in es:
        for w in focus(e):
            for g in LEX.get(w, [w] if w in taught else []):
                tested[g].add(order[i]);
                if e["interaction"] in ("spell", "build", "write_sentence"): tested_spell[g].add(order[i])
    passage = [b for b in l["blocks"] if b["metadata"].get("view") == "passage"]
    text = " ".join(" ".join(map(str, b["examples"])) if b["examples"] else str(b["body"]) for b in passage)
    rows.append(dict(lesson=i, title=l["title_vi"], steps=len(l["blocks"]), exercises=len(es), new_letters=len(l.get("new_graphemes") or []), new_tricky=len(l.get("new_tricky_words") or []),
        produce=sum(e["interaction"] in PRODUCE for e in es), check=len(test), chance=round(sum(map(chance, test)) / len(test), 2) if test else None, passage_words=len(re.findall(r"[A-Za-z']+", text))))
main = [byid[x] for l in L for x in used[l["lesson_id"]]]
skills = defaultdict(lambda: Counter())
for e in main:
    for t in e["skill_tags"]: skills[t]["produce" if e["interaction"] in PRODUCE else "recognise"] += 1
last = len(L) - 1
spacing = {g: dict(taught=i, tested_in=len([x for x in tested[g] if x >= order[i]]), spelled_in=len([x for x in tested_spell[g] if x >= order[i]]), lessons_left=last - order[i]) for g, i in taught.items()}
pics = {re.sub(r"^img-(obj|word|act|verb)-", "", x["asset_id"]) for e in main for x in e.get("option_images") or []}
pics |= {re.sub(r"^img-(obj|word|act|verb)-", "", a["asset_id"]) for a in B["assets"] if a["asset_id"].startswith("img")}
meaning = [w for w in LEX if w in pics]
out = dict(lessons=rows, exercises=len(main), recognise=sum(e["interaction"] not in PRODUCE for e in main), produce=sum(e["interaction"] in PRODUCE for e in main),
    interactions=Counter(e["interaction"] for e in main), check_items=dict(leak), skills={k: dict(v) for k, v in skills.items()}, spacing=spacing,
    lexicon=len(LEX), lexicon_with_picture=len(meaning), passage_words=sum(r["passage_words"] for r in rows))
if "--json" in sys.argv: json.dump(out, open(sys.argv[sys.argv.index("--json") + 1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for r in rows: print(*r.values(), sep=" | ")
print({k: v for k, v in out.items() if k not in ("lessons", "spacing")}); print({g: (v["taught"], v["tested_in"], v["spelled_in"], v["lessons_left"]) for g, v in spacing.items()})
