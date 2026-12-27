"""Course files for a speaking app. build.py kids|adults  ->  <app>/data + <app>/dist (ready to serve).
All content is a DRAFT written with AI. Nothing here is approved."""
import sys, os, re, json, itertools, shutil, base64, random
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HERE); LEARN = os.path.join(APP, "../learn")
MODE = sys.argv[1] if len(sys.argv) > 1 else "kids"; OUT = f"{APP}/{MODE}"; os.makedirs(OUT + "/data", exist_ok=True); os.makedirs(OUT + "/audio", exist_ok=True)
SRC = open(LEARN + "/js/scene.js").read() + open(LEARN + "/js/cast.js").read() + (open(APP + "/js/people.js").read() if MODE == "adults" else ""); RIGS = set(re.findall(r"^  \"?([\w-]+)\"?: *\{ (?:fur|skin)", SRC, re.M)); BGS = set(re.findall(r"^  (\w+): \[", SRC, re.M)); PICS = {f[:-5] for f in os.listdir(LEARN + "/img")}
ROLE = [("who", r"^(Ai|Tên|Con nào|Của ai|Hỏi ai|Người nào|Con gì$)"), ("do", r"(Làm gì|làm gì|Đang|Đã|Làm nghề)"), ("where", r"(Ở đâu|Chỗ nào)"), ("when", r"(Khi nào|Lúc nào|Khi$|Một ngày)"), ("how", r"(Thế nào|Màu|Cỡ|So sánh|Nối|Có hay|Trả lời|Vì sao|Nên|Thì)"), ("what", r"(Cái gì|Món gì|Có gì|Ý|Chuyện)")]
err, use = [], set()
def bad(*a): err.append(" ".join(map(str, a)))
def eqs(s): a, _, b = s.partition(" = "); return a.strip(), b.strip()
def dirs(s, w):
    d = []
    for x in s.split():
        k, _, v = x.partition(":"); d.append([k, v])
        if k in "codepbt" or k in ("d", "e"):
            if k == "b":
                if v not in BGS: bad(w, "nền", v)
            elif k in "coetdpw" and v not in RIGS and v != "me": use.add(v); v in PICS or bad(w, "hình", v)
        if k == "w": use.add(v); v in PICS or bad(w, "hình", v)
    return d
def mk(p, ps):
    t = re.sub(r"\{(\d)\}", lambda m: ps[int(m[1]) - 1], p); t = re.sub(r"\s+", " ", t).strip(); t = re.sub(r"([.?!] )([^\W\d_])", lambda m: m[1] + m[2].upper(), t); return t[0].upper() + t[1:]
def beat(l, w):
    parts = l.split(" :: "); a = parts[0].split(); bg = None
    if a and a[0] in BGS: bg = a.pop(0)
    for x in a:
        m = re.match(r"^-?((?:[LW]:[^@!^]+)|[a-z0-9-]+)", x)
        if x[0] not in "~%&" and m and m[1][1:2] != ":" and m[1] not in RIGS: use.add(m[1]); m[1] in PICS or bad(w, "hình phim", m[1])
    o = {"a": a}
    if bg: o["bg"] = bg
    if len(parts) > 1:
        who, _, t = parts[1].partition(": "); o["w"] = who
        if who == "vi": o["t"] = t.strip()
        else:
            o["t"], o["v"] = eqs(t)
            if not o["v"]: bad(w, "thiếu nghĩa", t)
    return o
stages, L, cur = [], [], None
for f in sorted(os.listdir(APP + "/content")):
    if not re.fullmatch(MODE + r"\d\.txt", f): continue
    sec = None
    for ln in open(f"{APP}/content/{f}"):
        ln = ln.rstrip("\n"); s = ln.strip()
        if not s: sec = None if sec == "film" else sec; continue
        if s.startswith("#S"): n, t, d, bg, host = [x.strip() for x in s[2:].split("|")]; stages.append({"id": "S" + n, "t": t, "d": d, "bg": bg, "host": host}); continue
        if s.startswith("=="):
            n, bg, ic, t, goal = [x.strip() for x in s[2:].split("|")]; cur = {"st": stages[-1]["id"], "id": ("K" if MODE == "kids" else "A") + n, "n": int(n), "bg": bg, "ic": ic, "t": t, "goal": goal, "sl": [], "ask": [], "gap": [], "link": [], "free": [], "dlg": [], "qa": [], "talk": [], "film": None}; L.append(cur); sec = None; use.add(ic); ic in PICS or bad(n, "hình", ic); bg in BGS or bad(n, "nền", bg); continue
        w = cur["id"]
        m = re.match(r"^(w|p|grow|ear|talk|qa|film|ctx|dlg|gist|ask|gap|link|free): ?(.*)$", s)
        if m and not (sec in ("talk", "film", "dlg") and m[1] in ("w", "p")):
            k, v = m[1], m[2]; sec = k
            if k == "w":
                cur["w"] = []
                for x in v.split(" ; "):
                    a, b = eqs(x); b, _, i = b.partition(" #"); cur["w"].append([a, b.strip(), i.strip()]); i = i.strip()
                    if MODE == "kids" and i not in RIGS: use.add(i); i in PICS or bad(w, "hình từ", i)
            elif k == "p": cur["p"], cur["pv"] = eqs(v)
            elif k == "grow": a, b = eqs(v); cur["gr"] = [x.strip() for x in a.split(" > ")]; cur["grv"] = b
            elif k == "ear": cur["ear"] = [x.strip() for x in v.split(" ~ ")]; len(cur["ear"]) == 3 or bad(w, "ear")
            elif k == "talk": cur["tbg"] = v.strip(); v.strip() in BGS or bad(w, "nền", v)
            elif k == "qa":
                q, r = v.split(" = ", 1); mm = re.match(r"(.*?)\s*\[(.*?)\]\s*>\s*(.*)$", r); a = [x.strip() for x in mm[3].split(" | ")]; len(a) == 3 or bad(w, "qa", v); cur["qa"].append([q.strip(), mm[1], dirs(mm[2], w), *a])
            elif k == "ctx": cur["ctx"] = v
            elif k == "dlg": cur["oth"] = v.strip(); v.strip() in RIGS or bad(w, "ai", v)
            elif k in ("gist", "ask"):
                a = [x.strip() for x in v.split(" | ")]; len(a) == 4 or bad(w, k, v); (cur["ask"].insert(0, a) if k == "gist" else cur["ask"].append(a))
            elif k == "gap":
                a = re.match(r"(.*)\[(.*)\](.*)$", v); o = a[2].split("|"); len(o) == 3 or bad(w, k, v); cur["gap"].append([a[1], o, a[3]])
            elif k == "link": a = [x.strip() for x in v.split(" ~ ")]; len(a) == 3 or bad(w, k, v); cur["link"].append(a)
            elif k == "free": a = [x.strip() for x in v.split(" | ")]; len(a) == 3 or bad(w, k, v); cur["free"].append([*eqs(a[0]), [x.strip() for x in a[1].split(" / ")], *eqs(a[2])])
            elif k == "film": t, by = [x.strip() for x in v.split("|")]; cur["film"] = {"t": t, "by": by, "b": []}
            continue
        m = re.match(r"^(\d) ([^:]+): (.*)$", s)
        if m and sec not in ("talk", "film"):
            o = []
            for x in m[3].split(" ; "):
                a, b = eqs(x); mm = re.match(r"(.*?)\s*\[(.*)\]$", b)
                if not mm: bad(w, "ô", x); continue
                o.append([a, mm[1], dirs(mm[2], w)])
            nm = m[2].strip(); cur["sl"].append({"n": nm, "r": next((r for r, q in ROLE if re.search(q, nm)), "link"), "o": o}); continue
        if sec == "talk":
            who, _, t = s.partition(": "); a, b = eqs(t); b or bad(w, "nghĩa", s); cur["talk"].append([who, a, b]); who == "me" or who in RIGS or bad(w, "ai", who); continue
        if sec == "dlg":
            who, _, t = s.partition(": "); a, b = eqs(t); b or bad(w, "nghĩa", s); cur["dlg"].append([who, a, b]); who in ("me", cur["oth"]) or bad(w, "ai", who); continue
        if sec == "film": cur["film"]["b"].append(beat(s, w)); continue
        bad(w, "không hiểu", s)
si = {}; per = {}
for i, l in enumerate(L):
    l["st"] = l["st"] if "st" in l else stages[0]["id"]; l["ls"] = {}
P = {}
for ln in open(f"{APP}/content/{MODE}-prompts.txt"):
    if ln.strip() and ln[0] != "#": k, _, v = ln.strip().partition(" = "); P[k] = v
sys.path.insert(0, LEARN + "/tools"); import praise
TITLE = praise.titles(LEARN + "/content/titles.txt")
PR, SPOKEN = praise.load(f"{APP}/content/{MODE}-praise.txt")
clips, wordsn = {"common": ["v:" + v for v in dict.fromkeys([*P.values(), *SPOKEN])]}, set()
if MODE == "kids": HI = praise.hello(LEARN + "/js/hello.js"); clips["common"] += HI[0]; use |= set(HI[1])
def pick(l):
    """Four sentences to remember later: different choices in every slot, then the long one."""
    r = random.Random(l["n"]); S = l["sl"]; o = []
    for q in range(3): c = [(q + (r.randrange(len(s["o"])) if q == 0 and i else i * q)) % len(s["o"]) for i, s in enumerate(S)]; o.append(c)
    return o
tot = 0
def adult(l):
    w = l["id"]; c = ["v:" + l["goal"], "v:" + l["ctx"]] + [f"s::{x[0]}" for x in l["w"]]; combos = list(itertools.product(*[range(len(s["o"])) for s in l["sl"]])); len(combos) > 24 and bad(w, "quá nhiều câu", len(combos))
    len(l["dlg"]) == 8 and len(l["w"]) == 5 and len(l["ask"]) == 3 and len(l["gap"]) == 3 and len(l["link"]) == 2 and len(l["free"]) == 2 or bad(w, "thiếu phần")
    T = " ".join(x[1] for x in l["dlg"])
    for a, o, b in l["gap"]: c.append("s::" + a + o[0] + b)
    for a, t, _ in l["dlg"]:
        for who in (["lan", "minh"] if a == "me" else [a]): c += [f"s:{who}:{t}", f"s:{who}~:{t}"]
    for a, b, v in l["link"]: c += ["s::" + a, "s::" + b, "v:" + re.sub(r",? (nghe như|thành|gần như|còn) \[[^\]]*\]", "", v)]
    c += ["s::" + mk(l["p"], [l["sl"][i]["o"][j][0] for i, j in enumerate(q)]) for q in combos]
    for q, _, _, a, _ in l["free"]: c += ["s:coach:" + q, "s::" + a]
    l["rc"] = pick(l); clips[w] = list(dict.fromkeys(c)); return len(combos)
for l in L:
    if MODE == "adults": tot += adult(l); continue
    w = l["id"]; c = []
    for k in ("w", "p", "gr", "ear"): k in l or bad(w, "thiếu", k)
    c.append("v:" + l["goal"]); c += [f"s::{x[0]}" for x in l["w"]]
    combos = list(itertools.product(*[range(len(s["o"])) for s in l["sl"]])); tot += len(combos); len(combos) > 40 and bad(w, "quá nhiều câu", len(combos))
    for q in combos: c.append("s::" + mk(l["p"], [l["sl"][i]["o"][j][0] for i, j in enumerate(q)]))
    for i, s in enumerate(l["sl"]): c += ["s::" + (o[0][0].upper() + o[0][1:]) for o in s["o"]] if MODE == "kids" and 0 else []
    l["rc"] = pick(l); c += ["s::" + x for x in l["gr"]] + ["s::" + x for x in l["ear"][:2]] + ["v:" + re.sub(r"[{}]", lambda m: m[0], l["ear"][2])]
    c += [f"s:{'pip' if a == 'me' else a}:{t}" for a, t, _ in l["talk"]]
    for q in l["qa"]: c += [f"s:quill:{q[0]}"] + [f"s::{x}" for x in q[3:]]
    if l["film"]:
        c.append("v:" + l["film"]["t"])
        if MODE == "kids":
            nm = TITLE[l["id"]]; nm[1] == l["film"]["t"] or bad(w, "tên phim khác titles.txt", l["film"]["t"]); l["film"] |= {"en": nm[0], "ps": nm[2]}; c.append("s::" + nm[0])
            for x in nm[2]: x in RIGS or use.add(x) or x in PICS or bad(w, "hình áp phích", x)
        for b in l["film"]["b"]:
            if "t" in b: c.append("v:" + b["t"] if b["w"] == "vi" else f"s:{b['w']}:{b['t']}")
        any(b.get("w") == l["film"]["by"] for b in l["film"]["b"]) or bad(w, "vai lồng tiếng không có lời", l["film"]["by"])
    n = 0
    sing = [x for x in c if x[0] == "s"]
    clips[l["id"]] = list(dict.fromkeys(c))
for x in ("zzz cross-mark check-mark-button red-question-mark crayon framed-picture open-book cooking musical-notes soccer-ball package clapper-board locomotive star trophy microphone speaking-head game-die ear sleeping-face cloud-with-rain backhand-index-pointing-up desktop-computer thought-balloon performing-arts puzzle-piece red-heart balloon chequered-flag alarm-clock books world-map railway-track deciduous-tree speech-balloon busts-in-silhouette magnifying-glass-tilted-left raised-hand hundred-points thinking-face musical-note party-popper clapping-hands input-latin-letters light-bulb headphone crescent-moon eyes").split():
    if x in PICS: use.add(x)
for b in BGS: pass
bgsrc = SRC; i = bgsrc.index("const BG = {"); use |= {x for x in re.findall(r'\["([a-z0-9-]+)", -?\d', bgsrc[i:]) if x in PICS}
stick = "star rocket rainbow unicorn crown sauropod ice-cream rubber-duck balloon butterfly octopus trophy lollipop dolphin red-heart sunflower t-rex cookie racing-car teddy-bear whale gem-stone cherry-blossom turtle".split(); use |= {x for x in stick if x in PICS}
if err: print("LỖI", len(err)); print("\n".join(err[:60]))
J = lambda o, f: json.dump(o, open(f"{OUT}/data/{f}", "w"), ensure_ascii=False, separators=(",", ":"))
for s in stages: any(l["st"] == s["id"] for l in L) or bad(s["id"], "chặng không có bài nào", s["t"])
PW = {}
if MODE == "kids":  # sounds of every English word, for the mouth pictures
    import phon; phon.EXTRA.update({k: [v.split()] for k, v in json.load(open(LEARN + "/content/pron.json")).items()})
    for x in sorted({x for v in clips.values() for k in v if k[:2] == "s:" for x in re.findall(r"[a-z']+", k.split(":", 2)[2].lower().replace("’", "'"))}):
        q = phon.prons(x)
        if q: PW[x] = " ".join(z.rstrip("012") for z in q[0])
J({"mode": MODE, "stages": stages, **({"pw": PW} if PW else {}), "les": [{k: l[k] for k in ("id", "n", "st", "bg", "ic", "t", "goal")} | {"film": l["film"] and l["film"]["t"], **({"fm": {k: l["film"][k] for k in ("t", "en", "ps")} | {"bg": next((b["bg"] for b in l["film"]["b"] if b.get("bg")), "garden")}} if MODE == "kids" and l["film"] else {}), "nr": len(l["rc"]) + 1} for l in L], "P": P, "pr": PR, "stick": [x for x in stick if x in PICS], "pics": sorted(use), "w": {}, "gp": {}, "names": []}, "course.json")
J({l["id"]: l for l in L}, "lessons.json")
for c in list(clips):  # English inside a Vietnamese line is spoken by the English voice
    extra = ["s::" + x for k in clips[c] if k[0] == "v" for x in re.findall(r"\{([^}]*)\}", k)]; have = set(clips[c]) | set(clips["common"]); clips[c] = list(clips[c]) + [x for x in dict.fromkeys(extra) if x not in have]
J(clips, "clips.json"); J({}, "say.json"); J([[n, base64.b64encode(open(f"{LEARN}/img/{n}.webp", "rb").read()).decode()] for n in sorted(use)], "pics.json")
n = sum(len(v) for v in clips.values()); print(MODE, len(L), "bài", len(stages), "chặng", tot, "câu ghép", n, "tiếng", len(use), "hình", os.path.getsize(OUT + "/data/pics.json") // 1024, "KB")
D = OUT + "/dist"; shutil.rmtree(D, ignore_errors=True); os.makedirs(D + "/js"); os.makedirs(D + "/css"); os.makedirs(D + "/data"); os.makedirs(D + "/img")
for f in ("core", "scene", "cast", "motion", "activities", "voice") + (("hello", "film", "mouth") if MODE == "kids" else ()): shutil.copy(f"{LEARN}/js/{f}.js", D + "/js/")
for f in os.listdir(APP + "/js"): (f in ("speak.js", {"kids": "home.js", "adults": "home2.js"}[MODE]) or MODE == "adults") and f != {"kids": "home2.js", "adults": "home.js"}[MODE] and shutil.copy(f"{APP}/js/{f}", D + "/js/")
for f in ("fonts", "scene", "app", "voice"): shutil.copy(f"{LEARN}/css/{f}.css", D + "/css/")
for f in os.listdir(APP + "/css"): shutil.copy(f"{APP}/css/{f}", D + "/css/")
shutil.copytree(LEARN + "/fonts", D + "/fonts"); [shutil.copy(f"{LEARN}/img/{n}.webp", D + "/img/") for n in ("backhand-index-pointing-up", "blossom", "deciduous-tree", "evergreen-tree") + (("hot-beverage", "croissant", "potted-plant") if MODE == "adults" else ())]  # drawn before the picture pack arrives
for f in ("course", "lessons", "pics", "audio", "clips"): os.path.exists(f"{OUT}/data/{f}.json") and shutil.copy(f"{OUT}/data/{f}.json", D + "/data/")
os.symlink(OUT + "/audio", D + "/audio")
if os.path.exists(f"{APP}/{MODE}.html"): shutil.copy(f"{APP}/{MODE}.html", D + "/index.html")
sys.exit(bool(err))
