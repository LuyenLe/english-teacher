"""Course text -> JSON for the app, plus the list of every clip that must exist.

data/course.json: stages, lesson list, word bank, sounds, prompts.   data/lessons.json: activities of every lesson.   data/clips.json: clips per lesson (input of audio.py)
"""
import json, os, re, sys, random
sys.path.insert(0, os.path.dirname(__file__))
import phon, course, praise
from phon import ORDER, ORD, parse, pseudo, ipa
from words import words, ALIAS
from course import ROOT, S, toks, CAST
NAMES = {"pip": "pˈɪp", "pat": "pˈæt", "meg": "mˈɛɡ", "gus": "ɡˈʌs", "rex": "ɹˈɛks", "quill": "kwˈɪl"}
VOW = "aeiou"

EN = re.compile(r"\b(the|you|is|are|of|and|every|can|what|good|not|we|never|they|before|this)\b", re.I)
def load_say(texts):
    """Vietnamese lines that hold English: what the Vietnamese voice says, with {...} for the English voice and {=g} for a letter name."""
    o = dict(x.split(" => ") for x in open(ROOT + "/content/say.txt", encoding="utf-8").read().strip().split("\n"))
    for t in texts:
        if t in o or "{" in t: continue
        q = re.split(r"(?<=[.!?])\s+", t); r = [f"{{{x}}}" if len(x.split()) > 3 and not re.search(r"[^\x00-\x7f]", x) and EN.search(x) else x for x in q]
        if r != q: o[t] = " ".join(r)
    return o
SAY = {}; ALL = {}

def main():
    old = json.load(open(ROOT + "/data/clips.json")) if os.path.exists(ROOT + "/data/clips.json") else {}
    SAY.update(load_say([k[2:] for v in old.values() for k in v if k[0] == "v"])); json.dump(SAY, open(ROOT + "/data/say.json", "w"), ensure_ascii=False, indent=0)
    phon.EXTRA.update({k: [v.split()] for k, v in json.load(open(ROOT + "/content/pron.json")).items()})
    TITLE = praise.titles(ROOT + "/content/titles.txt"); RIGS0 = set(re.findall(r"^  \"?([\w-]+)\"?: *\{ (?:fur|skin)", open(ROOT + "/js/scene.js").read() + open(ROOT + "/js/cast.js").read(), re.M))
    stages, L = course.load(); W = words(); P = json.load(open(ROOT + "/content/prompts.json")); T = json.load(open(ROOT + "/content/tips.json"))
    bank, heart, clips = {}, {}, {}
    icon = lambda n: ALIAS.get(n, n)
    def key(w): return w if w.startswith("I'") or w == "I" else w.lower()
    cur = [None]
    def clip(k):
        c = clips.setdefault(cur[0], [])
        if k not in c: c.append(k)
        return k
    def segs(w, code, fake=False):
        lw = w.lower()
        if fake: return [[g, p.rstrip("012") if " " not in p else " ".join(q.rstrip("012") for q in p.split())] for g, p, _ in pseudo(lw, code)]
        b, _ = parse(lw, code)
        if b is None: b, _ = parse(lw, "L07-12")
        return b and [[g, " ".join(q.rstrip("012") for q in p.split())] for g, p, _ in b[1]]
    def word(w, code):
        k = key(w)
        if k not in bank:
            m = W.get(k.lower(), ("", "")); e = {}
            s = segs(k, code)
            if s: e["s"] = s
            if m[0]: e["m"] = m[0]
            if m[1]: e["i"] = m[1]
            if k.lower() in heart: e["h"] = 1
            bank[k] = e
        clip("w:" + k); 
        if bank[k].get("m"): clip("v:" + bank[k]["m"])
        for s in bank[k].get("s") or []:
            if s[1]: cur0 = cur[0]; cur[0] = "common"; clip("p:" + s[1]); cur[0] = cur0
        return k
    def W_(ws, code): return [word(w, code) for w in ws]
    def en(t, who=""): 
        t = t.strip()
        if t: clip(f"s:{who}:{t}")
        return t
    def vi(t):
        t = t.strip()
        if t:
            clip("v:" + t)
            for x in re.findall(r"\{([^}]*)\}", SAY.get(t, "")): inline(x, cur[0] if cur[0] in ORD else "L07-12")
        return t
    def qz(a, code):
        q = a[0]; e = q.startswith("en:"); q = q[3:].strip() if e else q
        en(q.replace("___", "blank")) if e else vi(q)
        o = []
        for x in a[1:]:
            ok = x.startswith("*"); x = x.lstrip("*"); im = [icon(i) for i in re.findall(r"#([a-z0-9-]+)", x)]; t = re.sub(r"#[a-z0-9-]+", "", x).strip()
            isvi = bool(re.search(r"[^\x00-\x7f]", t)) or t in ("Tim", "Ben", "Sam", "Chip") and not e or t in VIPLAIN
            if t: vi(t) if isvi else en(t)
            o.append({"t": t, "i": im, "ok": ok, "v": int(isvi)})
        return {"q": q, "e": int(e), "o": o}
    VIPLAIN = {"Vui", "Ong bay nhanh", "Trong hang", "Hai", "Con chuột", "Ben", "Sam", "Tim"}
    gp_seen, out = [], {}
    cur[0] = "common"
    PR, SPOKEN = praise.load()
    for v in [*P.values(), *SPOKEN]: clip("v:" + v)
    for v in praise.hello(ROOT + "/js/hello.js")[0]: clip(v)
    for c in "abcdefghijklmnopqrstuvwxyz": clip("n:" + c)
    for ci, code in enumerate(ORDER):
        l = L[code]; cur[0] = code; st = l["st"]
        for h in l["heart"]: heart.setdefault(h.lower(), code)
        def act(a):
            k, r = a[0], a[1:]; raw = " | ".join(r)
            if k == "name": 
                it = []
                for x in re.findall(r"([A-Z])=([a-z0-9-]+):(.*?)(?=\s[A-Z]=|$)", raw): clip("w:" + x[2]); it.append({"l": x[0], "i": icon(x[1]), "w": x[2]})
                return {"k": k, "it": it}
            if k in ("find", "trace", "match"): return {"k": k, "ls": raw.split()}
            if k == "abc": return {"k": k}
            if k == "t":
                v = r[1] if len(r) > 1 else ""; vi(v)
                for x in re.findall(r"\{([^}]*)\}", v): inline(x, code)
                return {"k": "t", "sl": [{"s": re.sub(r"#([a-z0-9-]+)", lambda m: "#" + icon(m[1]), r[0]), "v": v}]}
            if k == "quiz": return {"k": k, "it": [qz(r, code)]}
            if k == "track": ls = S(raw, " / "); [en(x) for x in ls]; return {"k": k, "ls": ls}
            if k == "rhyme": 
                it = [x.split() for x in S(raw, " / ")]; [W_(x, code) for x in it]; return {"k": k, "it": it}
            if k in ("clap", "beat"):
                it = []
                for x in raw.split(): w, n = x.split("="); it.append({"w": word(w.replace("-", ""), code), "n": int(n), "p": w.split("-")})
                return {"k": k, "it": it}
            if k == "first":
                it = []
                for x in S(raw, " / "): p, y = x.split(":"); a2, odd = S(y); it.append({"a": W_(a2.split(), code), "o": word(odd, code)})
                return {"k": k, "it": it}
            if k == "same": it = [x.split() for x in S(raw, " | ")]; [W_(x, code) for x in it]; return {"k": k, "it": it}
            if k == "robot": return {"k": k, "it": W_([x.replace("-", "") for x in raw.split()], code)}
            if k in ("blend", "spell", "say"): return {"k": k, "w": W_(raw.split(), code)}
            if k == "hear": it = [x.split() for x in S(raw, " / ")]; return {"k": k, "it": [W_(x, code) for x in it]}
            if k == "fam": rr = r[0].strip("-"); return {"k": k, "r": rr, "on": r[1].split(), "w": W_([o + rr for o in r[1].split()], code)}
            if k == "last": it = [x.split("=") for x in raw.split()]; W_([x[0] for x in it], code); return {"k": k, "it": it}
            if k == "swap": return {"k": k, "it": [W_(x.split(), code) for x in r]}
            if k == "sort":
                b = []
                for x in r[1:]:
                    n, ws = x.split(":"); ws = ws.split()
                    if "_" in " ".join(ws): ws = [w.replace("_", " ") for w in ws]; [en(w) for w in ws]
                    else: ws = W_(ws, code)
                    b.append({"n": n, "w": ws})
                return {"k": k, "q": vi(r[0]), "b": b}
            if k == "magic": it = [x.split("=") for x in raw.split()]; [W_([q for q in x if q != "Pete"] + (["pete"] if "Pete" in x else []), code) for x in it]; return {"k": k, "it": [[y.lower() if y != "Pete" else "pete" for y in x] for x in it]}
            if k in ("syl", "sylspell"): return {"k": k, "it": [{"p": x.split("-"), "w": word(x.replace("-", ""), code)} for x in raw.split()]}
            if k == "phrase":
                it = [S(x, " / ") for x in S(raw, " ; ")]; [[en(y) for y in x] + [en(" ".join(x))] for x in it]; return {"k": k, "it": it}
            if k == "cloze":
                it = []
                for x in S(raw, " / "):
                    m = re.search(r"\{([^}]*)\}", x); o = m[1].split("/"); en(x.replace(m[0], o[0])); it.append({"a": x[:m.start()], "b": x[m.end():], "o": o, "f": x.replace(m[0], o[0])})
                    # a second blank in the same sentence becomes plain text
                    if "{" in it[-1]["b"]: y = re.sub(r"\{([^}/]*)[^}]*\}", r"\1", it[-1]["b"]); it[-1]["b"] = y; it[-1]["f"] = it[-1]["a"] + o[0] + y; clips[code].remove(f"s::{x.replace(m[0], o[0])}"); en(it[-1]["f"])
                return {"k": k, "it": it}
            if k in ("order", "seq"): ls = S(raw, " / "); [en(x) for x in ls]; return {"k": k, "ls": ls}
            if k == "join": 
                it = []
                for x in S(raw, " / "): a2, b2 = x.split("="); en(b2) if " " in b2 or "'" in b2 else word(b2, code); it.append([a2.strip(), b2.strip()])
                return {"k": k, "it": it}
            if k == "pick":
                it = []
                for x in r: t, o = x.split("="); o = o.split("/"); w = re.sub("_+", o[0], t); it.append({"t": re.sub("_+", "_", t), "o": o, "w": word(w, code)})
                return {"k": k, "it": it}
            if k == "fixit": it = [S(x, " = ") for x in S(raw, " / ")]; [en(x[1]) for x in it]; return {"k": k, "it": it}
            if k == "read":
                ps = []
                for x in S(r[1], " // "):
                    kk = "h" if x[0] == "#" else "c" if x[0] == "^" else "p"; x = x.lstrip("#^ "); q = re.split(r"(?<=[.!?])\s+(?=[A-Z\"])", x)
                    [en(y) for y in q]; ps.append({"k": kk, "s": q})
                return {"k": k, "t": en(r[0]), "ps": ps, "i": icon(r[2]) if len(r) > 2 else ""}
            if k == "plan": return {"k": k, "q": r[0], "f": r[1:]}
            if k == "compose":
                q, im, model, start, ck, n = r; m = re.split(r"(?<=[.!?])\s+(?=[A-Z\"])", model); [en(y) for y in m]
                if re.search(r"[^\x00-\x7f]", q): 
                    e = 0; qv = re.sub(r"([A-Za-z' ]+)$", "", q) if False else q
                else: e = 1
                (en if e else vi)(q); return {"k": k, "q": q, "e": e, "i": [icon(x[1:]) for x in im.split()], "m": m, "st": start, "ck": ck.split(","), "n": int(n)}
            raise SystemExit(f"{code}: hoạt động lạ {k}")
        def inline(x, code):
            """{...} inside a Vietnamese line: a letter sound, a word, or a sentence."""
            low = x.lower()
            if x[0] == "=": return
            if len(x) <= 2 and low in phon.G and low not in ("he", "go", "to", "be", "me", "we", "no", "so", "by", "my", "at", "an", "it", "in", "on", "is", "ed", "or", "re", "ly", "un"):
                p = " ".join(q.rstrip("012") for q in phon.G[low][0][0]); c0 = cur[0]; cur[0] = "common"; clip("p:" + p); cur[0] = c0
            elif low in ("un", "re", "dis", "ful", "less", "ly", "ness", "ment"): clip("w:" + low)
            elif re.fullmatch(r"[A-Za-z]+", x) : word(x, code)
            else: en(x)
        def merge(acts):
            o = []
            for a in acts:
                if o and a["k"] == o[-1]["k"] and a["k"] == "t": o[-1]["sl"] += a["sl"]
                elif o and a["k"] == o[-1]["k"] == "quiz": o[-1]["it"] += a["it"]
                else: o.append(a)
            return o
        ses = []; allw = []
        n_snd = 0
        for s in l["ses"]:
            acts = []
            if s["snd"]:
                n_snd += 1; ws = s["words"]
                gs = []
                for x in s["snd"]:
                    g = x["g"]; w0 = next((w for w in ws if any(y[0] == g for y in (segs(w, code) or []))), None)
                    p = next((y[1] for y in segs(w0, code) if y[0] == g), None) if w0 else None
                    if not p and g != "nk": p = " ".join(q.rstrip("012") for q in [r for r in phon.G[g] if ORD[r[1]] <= ci][-1][0])
                    if g == "or" : p = "AO R"
                    if g == "ore": p = "AO R"
                    if g == "ng": p = "NG"
                    if g == "nk": p = "NG K"
                    if g == "o" and st == "S01": p = "AA"
                    if g == "s" and code == "L01-07": p = "Z"
                    base = p.split()[0]; tip = T.get(p) or T.get(base, ""); vi(tip); clip("w:" + x["w"]) if x["w"] not in ("z",) else None
                    c0 = cur[0]; cur[0] = "common"; clip("p:" + p); cur[0] = c0
                    ex = [word(w, code) for w in ws if (g in w if g == "nk" else any(y[0] == g and y[1] == p for y in (segs(w, code) or [])))][:3]
                    e = {"g": g, "p": p, "i": icon(x["img"]), "w": x["w"], "tip": tip, "ex": ex}; gs.append(e); gp_seen.append([g, p, code])
                    acts.append({"k": "snd", **e})
                    acts.append({"k": "gpc", "g": [[g, p]], "x": []})
                    if st == "S01": acts.append({"k": "trace", "ls": [g]})
                if len(gs) > 1: acts.append({"k": "gpc", "g": [[e["g"], e["p"]] for e in gs], "x": []})
                if ws:
                    acts.append({"k": "blend", "w": W_(ws[:6], code)})
                    pw = [w for w in W_(ws, code) if bank[w].get("i")]
                    if len(set(bank[w]["i"] for w in pw)) >= 3: acts.append({"k": "mean", "w": pw[:6]})
                    if not any(a[0] == "spell" for a in s["acts"]): acts.append({"k": "spell", "w": W_([w for w in ws if "'" not in w][:4], code)})
                allw += ws
                s["t"] = ("Âm " if len(gs) == 1 else "Âm ") + " và ".join(dict.fromkeys(e["g"].replace("_e", "_e") for e in gs))
            acts += [act(a) for a in s["acts"]]
            acts = merge(acts)
            for a in acts:
                if a["k"] in ("blend", "syl"): allw += a["w"] if a["k"] == "blend" else [x["w"] for x in a["it"]]
                if a["k"] == "sort" and st not in ("S00", "S06", "S07"): allw += [w for b in a["b"] for w in b["w"]]
            sayw = [w for a in acts if a["k"] == "blend" for w in a["w"]][:4]
            if sayw and st != "S00": acts.append({"k": "say", "w": sayw})
            ses.append({"t": s["t"], "a": acts})
        def readable(t, c):  # shown in English on screen only when the child can read every word by now
            return all(w.lower() in heart or phon.parse(w.lower(), c)[0] is not None or w in ("I", "a", "A") for w in re.findall(r"[A-Za-z']+", t))
        def beats(b):
            o = []
            for x in b:
                a2 = [re.sub(r"^(-?)([a-z0-9-]+?)(?=[@!^]|$)", lambda m: m[1] + icon(m[2]), y) if y[0] not in "~LW" else y for y in x["a"]]
                t = x["t"]
                if x["w"] == "vi": vi(t)
                elif t:
                    m = re.findall(r"\{([a-z]+)\}", t)
                    if m: 
                        for g in m: inline(g if len(g) < 3 else g, code)
                    else: en(t, x["w"])
                o.append({**({"bg": x["bg"]} if x["bg"] else {}), "a": a2, **({"w": x["w"]} if x["w"] else {}), **({"t": t} if t else {}), **({"v": x["v"], **({"r": 1} if t and st != "S00" and readable(t, code) else {})} if x.get("v") else {})})
            return o
        if l["story"]:
            acts = []
            if l["heart"]: acts.append({"k": "heart", "w": W_([h for h in l["heart"]], code)})
            if l["sents"]: [en(x) for x in l["sents"]]; acts.append({"k": "sent", "s": l["sents"]})
            acts.append({"k": "story", "t": en(l["story"]["t"]), "b": beats(l["story"]["b"])})
            if l["ask"]: acts.append({"k": "quiz", "ask": 1, "it": [qz(a, code) for a in l["ask"]]})
            if l["write"]: [(en(x["en"]), vi(x["vi"])) for x in l["write"]]; acts.append({"k": "dict", "s": l["write"]})
            acts += merge([act(a) for a in l.get("post", [])])
            if l["sents"]: acts.append({"k": "say", "s": l["sents"][:2]})
            ses.append({"t": "Truyện: " + l["story"]["t"], "a": acts, "st": 1})
        elif l["sents"] or l["write"]:
            acts = []
            if l["heart"]: acts.append({"k": "heart", "w": W_(l["heart"], code)})
            if l["sents"]: [en(x) for x in l["sents"]]; acts.append({"k": "sent", "s": l["sents"]})
            if l["write"]: [(en(x["en"]), vi(x["vi"])) for x in l["write"]]; acts.append({"k": "dict", "s": l["write"]})
            if l["sents"]: acts.append({"k": "say", "s": l["sents"][:2]})
            if acts: ses.append({"t": "Đọc và viết câu", "a": acts})
        # recap part of the closing film: sounds, words with pictures
        rg = [[a["g"], a["p"], a["i"], a["w"]] for s in ses for a in s["a"] if a["k"] == "snd"]
        rl = [[x["l"], x["i"], x["w"]] for s in ses for a in s["a"] if a["k"] == "name" for x in a["it"]] or [[x, "", ""] for s in ses for a in s["a"] if a["k"] == "trace" and st == "S00" for x in a["ls"]][:8]
        uw = list(dict.fromkeys(allw)); rw = [w for w in uw if w in bank and bank[w].get("i")][:6] if st != "S00" else []
        nm = TITLE[code]; cur[0] = code; clip("s::" + nm[0]); assert nm[1] == l["film"]["t"], (code, nm, l["film"]["t"]); [icon(x) for x in nm[2] if x not in RIGS0]
        film = {"k": "film", "t": vi(l["film"]["t"]), "en": nm[0], "ps": nm[2], "g": rg[:6], "l": rl[:8], "w": rw, "b": beats(l["film"]["b"])}
        if l["test"]:
            tl = l["test"]; W_(tl["real"], code); ps = []
            for w in tl["pseudo"]:
                sg = segs(w, code, True); clip("x:" + w + ":" + " ".join(q for _, p, _ in pseudo(w, code) for q in p.split())); ps.append({"w": w, "s": sg})
                for q in sg:
                    if q[1]: cur[0] = "common"; clip("p:" + q[1]); cur[0] = code
            ses.append({"t": "Đọc từ chưa gặp và xem phim", "a": [{"k": "test", "r": tl["real"], "p": ps}, film]})
        else: ses.append({"t": "Phim: " + l["film"]["t"], "a": [film]})
        # a decoy pool for the "hear the sound, tap the letter" game
        known = [[g, p] for g, p, _ in gp_seen]
        for s in ses:
            for a in s["a"]:
                if a["k"] == "gpc":
                    ps = {x[1] for x in a["g"]}; gs = {x[0] for x in a["g"]}
                    pool = [x for x in {tuple(x) for x in known} if x[1] not in ps and x[0] not in gs]; pool.sort(key=lambda x: -max(i for i, y in enumerate(known) if tuple(y) == x)); a["x"] = [list(x) for x in pool[:6]] or [["m", "M"], ["o", "AA"], ["f", "F"]]
        vi(l["open"]); vi(l["vi"])
        ob = {"id": code, "en": l["en"], "vi": l["vi"], "st": st, "open": l["open"], "ses": ses, "gp": [[g, p] for g, p, c in gp_seen if c == code], "w": [w for w in uw if w in bank], "h": l["heart"]}
        out[code] = ob
        ALL[code] = ob
    def lic(c):
        """picture that stands for the lesson on the map"""
        o = out[c]
        for s in o["ses"]:
            for a in s["a"]:
                if a["k"] == "snd": return a["i"]
                if a["k"] == "name": return a["it"][0]["i"]
        for b in L[c]["film"]["b"]:
            for x in b["a"]:
                m = re.match(r"([a-z][a-z0-9-]+)", x)
                if m and m[1] not in RIGS: return icon(m[1])
        return "star"
    RIGS = set(re.findall(r"^  \"?([\w-]+)\"?: *\{ (?:fur|skin)", open(ROOT + "/js/scene.js").read() + open(ROOT + "/js/cast.js").read(), re.M))
    # A page may hold 512 files, so the smallest pictures (none that the page draws before loading) go into one file.
    import base64
    code = "".join(open(f"{ROOT}/{f}").read() for f in ("js/scene.js", "js/cast.js", "js/app.js", "js/core.js", "js/activities.js", "js/film.js", "js/hello.js", "css/app.css", "css/scene.css", "index.html"))
    im = sorted((os.path.getsize(f"{ROOT}/img/{f}"), f[:-5]) for f in os.listdir(ROOT + "/img") if f.endswith(".webp") and not re.search(r"(?<![\w-])" + re.escape(f[:-5]) + r"(?![\w-])", code))[:150]
    open(ROOT + "/data/pics.json", "w").write("[\n" + ",\n".join(json.dumps([n, base64.b64encode(open(f"{ROOT}/img/{n}.webp", "rb").read()).decode()]) for _, n in im) + "\n]\n")
    cl = {"stages": stages, "pics": sorted(f[:-5] for f in os.listdir(ROOT + "/img") if f.endswith(".webp")), "gp": {g: " ".join(q.rstrip("012") for q in v[0][0].split()) if isinstance(v[0][0], str) else " ".join(q.rstrip("012") for q in v[0][0]) for g, v in phon.G.items()}, "les": [{"id": c, "ic": lic(c), "vi": out[c]["vi"], "en": out[c]["en"], "st": out[c]["st"], "n": len(out[c]["ses"]), "ses": [s["t"] for s in out[c]["ses"]], "film": L[c]["film"]["t"], "fm": {"t": TITLE[c][1], "en": TITLE[c][0], "ps": TITLE[c][2], "bg": next((b["bg"] for b in L[c]["film"]["b"] if b.get("bg")), "garden")}, "story": L[c]["story"]["t"] if L[c]["story"] else "", "gp": out[c]["gp"], "h": L[c]["heart"]} for c in ORDER], "w": bank, "P": P, "pr": PR, "names": NAMES}
    json.dump(ALL, open(ROOT + "/data/lessons.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(cl, open(ROOT + "/data/course.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump(clips, open(ROOT + "/data/clips.json", "w"), ensure_ascii=False, indent=0)
    allc = {k for v in clips.values() for k in v}; from collections import Counter
    print("bài", len(out), "tiếng", len(allc), dict(Counter(k[0] for k in allc)), "từ", len(bank), "không tách được:", [w for w, e in bank.items() if "s" not in e and not e.get("h")][:60])
    print({c: [len(s["a"]) for s in out[c]["ses"]] for c in list(out)[8:16]})
if __name__ == "__main__": main()
