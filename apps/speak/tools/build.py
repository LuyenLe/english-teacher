"""Course files for a speaking app. build.py kids|adults  ->  <app>/data + <app>/dist (ready to serve).
All content is a DRAFT written with AI. Nothing here is approved."""
import sys, os, re, json, itertools, shutil, base64, random
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HERE); LEARN = os.path.join(APP, "../learn")
MODE = sys.argv[1] if len(sys.argv) > 1 else "kids"; OUT = f"{APP}/{MODE}"; os.makedirs(OUT + "/data", exist_ok=True); os.makedirs(OUT + "/audio", exist_ok=True)
RIGS = set(re.findall(r"^  (\w+): *\{ (?:fur|skin)", open(LEARN + "/js/scene.js").read() + (open(APP + "/js/people.js").read() if os.path.exists(APP + "/js/people.js") else ""), re.M)); BGS = set(re.findall(r"^  (\w+): \[", open(LEARN + "/js/scene.js").read(), re.M)); PICS = {f[:-5] for f in os.listdir(LEARN + "/img")}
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
    t = re.sub(r"\{(\d)\}", lambda m: ps[int(m[1]) - 1], p); t = re.sub(r"\s+", " ", t).strip(); return t[0].upper() + t[1:]
def beat(l, w):
    parts = l.split(" :: "); a = parts[0].split(); bg = None
    if a and a[0] in BGS: bg = a.pop(0)
    for x in a:
        m = re.match(r"^-?((?:[LW]:[^@!^]+)|[a-z0-9-]+)", x)
        if x[0] != "~" and m and m[1][1:2] != ":" and m[1] not in RIGS: use.add(m[1]); m[1] in PICS or bad(w, "hình phim", m[1])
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
            n, bg, ic, t, goal = [x.strip() for x in s[2:].split("|")]; cur = {"id": "K" + n, "n": int(n), "bg": bg, "ic": ic, "t": t, "goal": goal, "sl": [], "qa": [], "talk": [], "film": None}; L.append(cur); sec = None; use.add(ic); ic in PICS or bad(n, "hình", ic); bg in BGS or bad(n, "nền", bg); continue
        w = cur["id"]
        m = re.match(r"^(w|p|grow|ear|talk|qa|film|say|key|note|test|sit): ?(.*)$", s)
        if m and not (sec in ("talk", "film") and m[1] in ("w", "p")):
            k, v = m[1], m[2]; sec = k
            if k == "w":
                cur["w"] = []
                for x in v.split(" ; "):
                    a, b = eqs(x); b, _, i = b.partition(" #"); cur["w"].append([a, b.strip(), i.strip()]); i = i.strip()
                    if i not in RIGS: use.add(i); i in PICS or bad(w, "hình từ", i)
            elif k == "p": cur["p"], cur["pv"] = eqs(v)
            elif k == "grow": a, b = eqs(v); cur["gr"] = [x.strip() for x in a.split(" > ")]; cur["grv"] = b
            elif k == "ear": cur["ear"] = [x.strip() for x in v.split(" ~ ")]; len(cur["ear"]) == 3 or bad(w, "ear")
            elif k == "talk": cur["tbg"] = v.strip(); v.strip() in BGS or bad(w, "nền", v)
            elif k == "qa":
                q, r = v.split(" = ", 1); mm = re.match(r"(.*?)\s*\[(.*?)\]\s*>\s*(.*)$", r); a = [x.strip() for x in mm[3].split(" | ")]; len(a) == 3 or bad(w, "qa", v); cur["qa"].append([q.strip(), mm[1], dirs(mm[2], w), *a])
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
        if sec == "film": cur["film"]["b"].append(beat(s, w)); continue
        bad(w, "không hiểu", s)
si = {}; per = {}
for i, l in enumerate(L):
    st = i * len(stages) // len(L); l["st"] = stages[st]["id"]; l["ls"] = {}
P = {}
for ln in open(f"{APP}/content/{MODE}-prompts.txt"):
    if ln.strip() and ln[0] != "#": k, _, v = ln.strip().partition(" = "); P[k] = v
clips, wordsn = {"common": ["v:" + v for v in P.values()]}, set()
def pick(l):
    """Four sentences to remember later: different choices in every slot, then the long one."""
    r = random.Random(l["n"]); S = l["sl"]; o = []
    for q in range(3): c = [(q + (r.randrange(len(s["o"])) if q == 0 and i else i * q)) % len(s["o"]) for i, s in enumerate(S)]; o.append(c)
    return o
tot = 0
for l in L:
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
        for b in l["film"]["b"]:
            if "t" in b: c.append("v:" + b["t"] if b["w"] == "vi" else f"s:{b['w']}:{b['t']}")
        any(b.get("w") == l["film"]["by"] for b in l["film"]["b"]) or bad(w, "vai lồng tiếng không có lời", l["film"]["by"])
    n = 0
    sing = [x for x in c if x[0] == "s"]
    clips[l["id"]] = list(dict.fromkeys(c))
for x in ("zzz cross-mark check-mark-button red-question-mark crayon framed-picture open-book cooking musical-notes soccer-ball package clapper-board locomotive star trophy microphone speaking-head game-die ear sleeping-face cloud-with-rain backhand-index-pointing-up desktop-computer thought-balloon performing-arts puzzle-piece red-heart balloon chequered-flag alarm-clock books world-map railway-track deciduous-tree speech-balloon busts-in-silhouette magnifying-glass-tilted-left raised-hand hundred-points thinking-face musical-note party-popper clapping-hands input-latin-letters light-bulb headphone crescent-moon eyes").split():
    if x in PICS: use.add(x)
for b in BGS: pass
bgsrc = open(LEARN + "/js/scene.js").read(); i = bgsrc.index("const BG = {"); use |= {x for x in re.findall(r'\["([a-z0-9-]+)", -?\d', bgsrc[i:]) if x in PICS}
stick = "star rocket rainbow unicorn crown sauropod ice-cream rubber-duck balloon butterfly octopus trophy lollipop dolphin red-heart sunflower t-rex cookie racing-car teddy-bear whale gem-stone cherry-blossom turtle".split(); use |= {x for x in stick if x in PICS}
if err: print("LỖI", len(err)); print("\n".join(err[:60]))
J = lambda o, f: json.dump(o, open(f"{OUT}/data/{f}", "w"), ensure_ascii=False, separators=(",", ":"))
J({"mode": MODE, "stages": stages, "les": [{k: l[k] for k in ("id", "n", "st", "bg", "ic", "t", "goal")} | {"film": l["film"] and l["film"]["t"], "nr": len(l["rc"]) + 1} for l in L], "P": P, "stick": [x for x in stick if x in PICS], "pics": sorted(use), "w": {}, "gp": {}, "names": []}, "course.json")
J({l["id"]: l for l in L}, "lessons.json")
J(clips, "clips.json"); J({}, "say.json"); J([[n, base64.b64encode(open(f"{LEARN}/img/{n}.webp", "rb").read()).decode()] for n in sorted(use)], "pics.json")
n = sum(len(v) for v in clips.values()); print(MODE, len(L), "bài", len(stages), "chặng", tot, "câu ghép", n, "tiếng", len(use), "hình", os.path.getsize(OUT + "/data/pics.json") // 1024, "KB")
D = OUT + "/dist"; shutil.rmtree(D, ignore_errors=True); os.makedirs(D + "/js"); os.makedirs(D + "/css"); os.makedirs(D + "/data"); os.makedirs(D + "/img")
for f in ("core", "scene", "motion", "activities"): shutil.copy(f"{LEARN}/js/{f}.js", D + "/js/")
for f in os.listdir(APP + "/js"): shutil.copy(f"{APP}/js/{f}", D + "/js/")
for f in ("fonts", "scene", "app"): shutil.copy(f"{LEARN}/css/{f}.css", D + "/css/")
for f in os.listdir(APP + "/css"): shutil.copy(f"{APP}/css/{f}", D + "/css/")
shutil.copytree(LEARN + "/fonts", D + "/fonts"); shutil.copy(LEARN + "/img/backhand-index-pointing-up.webp", D + "/img/")
for f in ("course", "lessons", "pics", "audio", "clips"): os.path.exists(f"{OUT}/data/{f}.json") and shutil.copy(f"{OUT}/data/{f}.json", D + "/data/")
os.symlink(OUT + "/audio", D + "/audio")
if os.path.exists(f"{APP}/{MODE}.html"): shutil.copy(f"{APP}/{MODE}.html", D + "/index.html")
sys.exit(bool(err))
