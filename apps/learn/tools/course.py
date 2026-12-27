"""Read content/s0*.txt into lessons, and check every word a child is asked to read."""
import re, os, sys, json, glob
sys.path.insert(0, os.path.dirname(__file__))
import phon
from phon import ORD, ORDER, parse, pseudo
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
CAST = "pip dad mom pat meg gus rex quill gran chip".split()
WHO = CAST + "vi robot king girl boy man dragon snake sheep mice bee owl fox snail bear duck cow monkey horse penguin snowman turtle elephant detective pig goat tiger lion panda crab alien hen rabbit zebra octopus dolphin whale lobster fish bat bird troll ogre wizard witch hero hedgehog squirrel starfish stone bug chick rooster baby".split()
TOK = re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)?")
S = lambda x, d="|": [y.strip() for y in x.split(d)]

def beat(line):
    left, right = (line.split("::", 1) + [""])[:2] if "::" in line else (line, "")
    right = right.strip(); who = ""
    m = re.match(r"([a-z]+): ", right)
    if m and m[1] in WHO: who, right = m[1], right[m.end():].strip()
    bg, act = None, []
    for i, t in enumerate(left.split()):
        if i == 0 and re.fullmatch(r"[a-z]+", t) and t in BGS: bg = t; continue
        act.append(t)
    t, _, v = right.partition(" = ")  # films: English = Vietnamese subtitle
    return {"bg": bg, "a": act, "w": who, "t": t.strip(), "v": v.strip()}
BGS = "garden hill forest night park stage bed kitchen room farm sea beach pond city school snow space shop castle cave river street zoo market library".split()

def films(out):
    """content/films.txt: every film is a talk between the characters, in English with Vietnamese subtitles."""
    cur = None
    for n, l in enumerate(open(ROOT + "/content/films.txt", encoding="utf-8"), 1):
        l = l.rstrip()
        if not l or l[0] == "%": continue
        if l.startswith("=="): c, t = S(l[2:]); cur = out[c]["film"] = dict(t=t, b=[]); continue
        b = beat(l); cur["b"].append(b)
        if b["t"] and (not b["w"] or not b["v"]): print("LỖI phim, dòng", n, "thiếu người nói hoặc phụ đề:", l)
    for c, l in out.items():
        if not l["film"]: print("LỖI", c, "chưa có phim")

def load():
    out, stages, cur, mode = {}, [], None, None
    for f in sorted(glob.glob(ROOT + "/content/s0*.txt")):
        for n, line in enumerate(open(f, encoding="utf-8"), 1):
            line = line.rstrip()
            if not line or line[0] == "%": continue
            if line.startswith("@@"):
                a = S(line[2:]); stages.append(dict(id=a[0], t=a[1], d=a[2], bg=a[3])); continue
            if line.startswith("=="):
                a = S(line[2:]); cur = dict(id=a[0], en=a[1], vi=a[2], st=stages[-1]["id"], open="", ses=[], heart=[], sents=[], story=None, ask=[], write=[], test=None, film=None, src=f"{os.path.basename(f)}:{n}"); out[a[0]] = cur; mode = None; continue
            m = re.match(r"(open|heart|sents|story|ask|write|test|film|adult):(?: |$)(.*)", line)
            if m:
                k, v = m[1], m[2].strip(); mode = None
                if k in ("open", "adult"): cur[k] = v
                elif k == "heart": cur["heart"] = v.split()
                elif k == "sents": cur["sents"] = S(v, " / ")
                elif k == "write":
                    cur["write"] += [dict(zip(("en", "vi"), S(x, " = "))) for x in S(v, " / ")]
                elif k == "test":
                    a = [x.split() for x in v.split(";")]; cur["test"] = dict(real=a[0], pseudo=(a[2] if len(a) > 2 else []) + (a[1] if len(a) > 1 else []))
                elif k in ("story", "film"): cur[k] = dict(t=v, b=[]); mode = k
                elif k == "ask": mode = "ask"
                continue
            if line.startswith("- "):
                mode = None; v = line[2:]; s = dict(t=v, snd=[], words=[], acts=[])
                if "=" in v:
                    a = S(v, " : "); s = dict(t="", snd=[], words=a[1].split() if len(a) > 1 else [], acts=[])
                    for x in re.findall(r"\S+=[^=]*(?=\s\S+=|$)", a[0]):
                        g, k = x.split("="); img, _, w = k.partition(":"); s["snd"].append(dict(g=g, img=img, w=w))
                cur["ses"].append(s); continue
            if line.startswith("+ "):
                a = S(line[2:])
                if cur["story"]: cur.setdefault("post", []).append(a)
                else: cur["ses"][-1]["acts"].append(a)
                continue
            if mode in ("story", "film"):
                b = beat(line); parts = re.split(r"(?<=[.!?]) (?=(?:%s): )" % "|".join(WHO), b["t"]); b["t"] = parts[0]; cur[mode]["b"].append(b)
                cur[mode]["b"] += [beat(":: " + x) for x in parts[1:]]; continue
            if mode == "ask":
                cur["ask"].append(S(line)); continue
            raise SystemExit(f"{f}:{n}: không hiểu dòng: {line[:80]}")
    films(out)
    return stages, out

def toks(t): return TOK.findall(re.sub(r"\{[^}]*\}", lambda m: m[0].strip("{}").replace("/", " "), t))

if __name__ == "__main__":
    ex = json.load(open(ROOT + "/content/pron.json")) if os.path.exists(ROOT + "/content/pron.json") else {}
    phon.EXTRA.update({k: [v.split()] for k, v in ex.items()})
    stages, L = load(); only = sys.argv[1:]; heart, seen, bad = {}, {}, 0
    for c in ORDER:
        if c not in L: continue
        l = L[c]
        for h in l["heart"]: heart.setdefault(h.lower(), c)
        def chk(txt, where, level="LỖI"):
            global bad
            r = []; level = 'từ mới' if free else level
            for w in toks(txt):
                lw = w.lower().replace("’", "'")
                if lw in heart or re.sub("(s|ed|d|ing)$", "", lw) in heart or (len(lw) == 1 and lw not in "ai"): continue
                b, why = parse(lw, c)
                if b is None: r.append(f"{w} ({why})")
            if r and (not only or c in only or l["st"] in only): bad += level == "LỖI"; print(f"{level} {c} {where}: " + ", ".join(dict.fromkeys(r)))
        free = l["st"] in ("S06", "S07")   # real texts: words outside the taught code are listed, not refused
        if l["st"] != "S00":
            for s in l["ses"]:
                chk(" ".join(s["words"]), "từ")
                for a in s["acts"]:
                    k = a[0]
                    if k in ("fam",): chk(" ".join(x + a[1].strip("-") for x in a[2].split()), "fam")
                    elif k in ("blend", "spell", "hear", "syl", "order", "cloze", "swap", "read"): chk(" ".join(a[1:]).replace(" / ", " ").replace("-", "") if k == "syl" else " ".join(a[1:]), k)
                    elif k == "sort" : chk(" ".join(x.split(":", 1)[1] for x in a[2:]), "sort")
                    elif k == "quiz":
                        chk(" ".join(x for x in a[1:] if x.startswith("en:")).replace("en:", ""), "quiz")
            for s in l["sents"] + [w["en"] for w in l["write"]]: chk(s, "câu")
            for k in ("story", "film"):
                if l[k]: chk(" ".join(b["t"] for b in l[k]["b"] if b["w"] != "vi"), k, "LỖI" if k == "story" else "phim"); chk(l[k]["t"] if k == "story" else "", "tên truyện")
            if l["test"]:
                chk(" ".join(l["test"]["real"]), "kiểm tra")
                for w in l["test"]["real"]:
                    if w in seen and (not only or c in only or l["st"] in only): print(f"LỖI {c} từ kiểm tra đã gặp ở {seen[w]}: {w}"); bad += 1
                for w in l["test"]["pseudo"]:
                    if not pseudo(w, c): print(f"LỖI {c} từ giả không đọc được: {w}"); bad += 1
                    if w in phon.CMU and (not only or l["st"] in only or c in only): print(f"xem lại {c}: từ giả có thật trong từ điển: {w}")
        alltx = " ".join(" ".join(s["words"]) + " " + " ".join(" ".join(a[1:]) for a in s["acts"]) for s in l["ses"]) + " ".join(l["sents"]) + " " + " ".join(b["t"] for k in ("story", "film") if l[k] for b in l[k]["b"] if b["w"] != "vi")
        for w in toks(alltx): seen.setdefault(w.lower(), c)
    print("bài", len(L), "lỗi", bad)
