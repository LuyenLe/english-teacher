"""Course files for an exam-practice app. build.py school|cert  ->  <mode>/data + <mode>/dist (ready to serve).
All content is a DRAFT written with AI. Original questions only: nothing is copied from a real test. Nothing here is approved."""
import sys, os, re, json, shutil, base64
HERE = os.path.dirname(os.path.abspath(__file__)); APP = os.path.dirname(HERE); LEARN = APP + "/../learn"; SPEAK = APP + "/../speak"
MODE = sys.argv[1] if len(sys.argv) > 1 else "school"; OUT = f"{APP}/{MODE}"; os.makedirs(OUT + "/data", exist_ok=True); os.makedirs(OUT + "/audio", exist_ok=True)
FILES = {"school": [("school1", "G"), ("school2", "G"), ("school3", "G")], "cert": [("toeic", "T"), ("ielts", "I")]}[MODE]; TRACK = {"G": "school", "T": "toeic", "I": "ielts"}
PICS = {f[:-5] for f in os.listdir(LEARN + "/img")}; err, use = [], set()
bad = lambda *a: err.append(" ".join(map(str, a)))
VO = [("emma", "tom"), ("jack", "sara"), ("nora", "david"), ("mia", "ben"), ("grace", "minh")]; TALK = ["grace", "ben", "nora", "david", "sara"]
sents = lambda t: [x.strip() for x in re.split(r"(?<=[.?!])(?<!Mr\.)(?<!Ms\.)(?<!Mrs\.)(?<!Dr\.) +(?=[A-Z\"0-9])", t) if x.strip()]
fillable = lambda q: q.count("___") == 1 and not re.match(r"Chỗ|Từ nào|Tìm lỗi|Câu nào|Which|Choose|Cùng nghĩa", q)
FIX = {"True", "False", "Not Given"}

def opts(s, w, n=4):
    o = [x.strip() for x in s.split(" / ")]
    if len(o) != n and not (set(o) <= FIX and len(o) == 3) and not (n == 4 and len(o) == 4): bad(w, "số lựa chọn", len(o), s[:80])
    if len(set(x.lower() for x in o)) != len(o) and "Look at" not in s: bad(w, "lựa chọn trùng", s[:80])
    return o
def order(q, o):
    """Printed order when it must not be shuffled: indexes of o, or None."""
    if set(o) <= FIX: return [o.index(x) for x in ("True", "False", "Not Given")]
    if set(o) == set("ABCD"): return [o.index(x) for x in "ABCD"]
    if q.startswith("Tìm lỗi"):
        L = [m.start() for m in re.finditer(r"\([A-D]\) ", q)]; ps = []
        for x in o:
            k = next((i for i, a in enumerate(L) if q[a + 4:].startswith(x)), None); ps.append(k)
        if None in ps or sorted(ps) != [0, 1, 2, 3]: bad("tìm lỗi", q[:90], ps); return None
        return [ps.index(i) for i in range(4)]
    return None

def parse(lines, w, vi=0):
    """Lines of one lesson or test -> blocks. A stimulus (passage, dialogue, talk, chart) is kept on every item that uses it."""
    d = {"r": [], "tip": [], "it": [], "p": []}; stim = None; As = []; nd = vi; nm = vi
    def add(o):
        if stim and o["k"] in "GQF": o["m"] = stim
        d["it"].append(o)
    for ln in lines:
        s = ln.strip()
        if s == "-": stim = None; continue
        m = re.match(r"^([A-Z]{1,2}\+?):\s?(.*)$", s)
        if not m: bad(w, "dòng lạ", s[:60]); continue
        k, v = m[1], m[2]; f = [x.strip() for x in v.split("|")]
        if k in ("S", "E", "P"):
            a, _, b = v.rpartition(" = "); b.strip() or bad(w, "thiếu nghĩa", v[:50]); x = [a.strip(), b.strip()]
            if k == "S": d["s"] = x
            elif k == "P": d["p"].append(x)
            else: d["r"][-1]["e"].append(x)
        elif k == "R": d["r"].append({"t": f[0], "f": f[1] if len(f) > 1 else "", "n": f[2] if len(f) > 2 else "", "e": []})
        elif k == "T": d["tip"].append(v)
        elif k == "A": stim = {"k": "A", "t": f[0], "x": [y.strip() for y in " ".join(f[1:]).split("-----")]}; As.append(stim)
        elif k == "A+": stim = {"k": "A", "t": v, "x": [y for a in As for y in a["x"]]}
        elif k in ("L", "LG"): V = VO[nd % len(VO)]; nd += 1; stim = {"k": "L", "x": [[V[i % 2], t] for i, t in enumerate(f)]}
        elif k in ("M", "MG"): vo = TALK[nm % len(TALK)]; nm += 1; stim = {"k": "M", "x": [[vo, t] for t in sents(v)]}
        elif k == "C": stim = {"k": "C", "c": f[0], "t": f[1], "x": f[2].split(","), "s": [[a.split(":")[0].strip(), [float(q) for q in a.split(":")[1].split(",")]] for a in f[3:]]}
        elif k in ("G", "Q"):
            if len(f) < 3: bad(w, "thiếu phần", v[:60]); continue
            o = {"k": k, "q": f[0], "o": opts(f[1], w)}; od = order(f[0], o["o"])
            if od: o["od"] = od
            if k == "G": len(f) == 4 or bad(w, "G", v[:60]); o["c"] = f[2]; o["st"] = [x.strip() for x in f[3].split(" ; ")]
            else: o["w"] = f[2]
            if fillable(f[0]):
                a = o["o"][0]; x = f[0].replace("___", "" if a.startswith("(") else a); x = re.sub(r"\s+", " ", x).replace(" ,", ",").strip(); x = re.sub(r"\.\.", ".", x); o["say"] = x[0].upper() + x[1:]
                if re.search(r"[à-ỹđ]", x, re.I) or x.count('"') % 2: del o["say"]
            add(o)
        elif k == "F": a, _, b = v.partition("→"); b, _, y = b.partition(" | "); q = a.strip()
        if k == "F":
            while "→" in b: x, _, b = b.partition("→"); q += " → " + x.strip()  # a rewrite question holds an arrow of its own
            o = {"k": "F", "q": q, "a": [x.strip() for x in b.split(" / ")], "w": y.strip()}; "___" in q or bad(w, "F thiếu chỗ trống", q[:60]); add(o)
        elif k in ("H", "HG"): V = VO[nd % len(VO)]; nd += 1; o = {"k": "H", "q": f[0], "o": opts(f[1], w, 3), "v": list(V)}; o.update({"g": 1, "st": [x.strip() for x in f[2].split(" ; ")]} if k == "HG" else {"w": f[2]}); add(o)
        elif k in ("I", "IG"):
            V = VO[nd % len(VO)][0]; nd += 1; ps = f[0].split(); [x in PICS or bad(w, "hình", x) for x in ps]; use.update(ps); o = {"k": "I", "p": ps, "o": opts(f[1], w), "v": [V]}; o.update({"g": 1, "st": [x.strip() for x in f[2].split(" ; ")]} if k == "IG" else {"w": f[2]}); add(o)
        elif k == "K":
            o = {"k": "K", "q": f[0], "pre": int(f[1]), "sec": int(f[2]), "a": sents(f[3])}
            if len(f) > 4 and f[4]: o["p"] = f[4].split(); [x in PICS or bad(w, "hình", x) for x in o["p"]]; use.update(o["p"])
            d["it"].append(o)
        elif k == "W": o = {"k": "W", "q": f[0], "a": f[1]}; stim and stim["k"] == "C" and o.update(m=stim); d["it"].append(o)
        elif k not in ("S", "E", "P", "R", "T", "A", "A+", "L", "LG", "M", "MG", "C", "G", "Q"): bad(w, "không hiểu", s[:50])
    return d

def keys(d):
    c = []
    if "s" in d: c.append("s::" + d["s"][0])
    c += ["s::" + e[0] for r in d["r"] for e in r["e"]] + ["s::" + p[0] for p in d["p"]]
    for o in d["it"]:
        m = o.get("m")
        if m and m["k"] in "LM": c += [f"s:{a}:{t}" for a, t in m["x"]]
        if "say" in o: c.append("s::" + o["say"])
        if o["k"] == "H": c += [f"s:{o['v'][0]}:{o['q']}"] + [f"s:{o['v'][1]}:{x}" for x in o["o"]]
        if o["k"] == "I": c += [f"s:{o['v'][0]}:{x}" for x in o["o"]]
        if o["k"] == "K": c += ["s:coach:" + o["q"]] + ["s::" + x for x in o["a"]]
    return list(dict.fromkeys(c))

stages, L = [], []
for f, pre in FILES:
    cur, n0 = None, len([l for l in L if l["id"][0] == pre])
    for ln in open(f"{APP}/content/{f}.txt"):
        s = ln.strip()
        if not s or s.startswith("# "): continue
        if s.startswith("#S"): a = [x.strip() for x in s[2:].split("|")]; stages.append({"id": f"S{a[0]}{pre}", "t": a[1], "d": a[2], "tr": TRACK[pre]}); continue
        if s.startswith("=="): a = [x.strip() for x in s[2:].split("|")]; n0 += 1; cur = {"st": stages[-1]["id"], "tr": TRACK[pre], "id": f"{pre}{n0:02d}", "ic": a[1], "t": a[2], "goal": a[3], "ln": []}; a[1] in PICS or bad(a[0], "hình", a[1]); use.add(a[1]); L.append(cur); continue
        cur["ln"].append(ln)
P = {}
for ln in open(f"{APP}/content/prompts.txt"):
    if " = " in ln: k, v = ln.strip().split(" = ", 1); P[k] = v
sys.path.insert(0, LEARN + "/tools"); import praise
PR, SPOKEN = praise.load(f"{APP}/content/praise.txt")
clips = {"common": ["v:" + v for v in dict.fromkeys([*P.values(), *SPOKEN])]}
for i, l in enumerate(L):
    d = parse(l.pop("ln"), l["id"], i); l.update(d); g = [j for j, o in enumerate(l["it"]) if o["k"] == "G" or o.get("g")]; ("s" in l and l["r"] and l["p"] and l["it"]) or bad(l["id"], "thiếu phần"); clips[l["id"]] = ["v:" + l["goal"]] + keys(d)
    if not g and l["it"][0]["k"] != "K": bad(l["id"], "thiếu câu làm mẫu")
T, cur = [], None
for ln in open(f"{APP}/content/tests.txt"):
    s = ln.strip()
    if not s: continue
    if s.startswith("=="): a = [x.strip() for x in s[2:].split("|")]; cur = {"id": a[0], "tr": a[1], "t": a[2], "min": int(a[3]), "d": a[4], "ln": []}; T.append(cur); continue
    cur["ln"].append(ln)
T = [t for t in T if (t["tr"] == "school") == (MODE == "school")]
for i, t in enumerate(T): d = parse(t.pop("ln"), t["id"], i + 2); t["it"] = d["it"]; clips[t["id"]] = keys({"r": [], "p": [], "it": [{k: v for k, v in o.items() if k != "say"} for o in d["it"]]}); [o.pop("say", 0) for o in t["it"]]
use |= {x for x in "world-map alarm-clock microphone bar-chart headphone trophy check-mark-button cloud-with-rain light-bulb memo speaking-head writing-hand graduation-cap star books backhand-index-pointing-up".split() if x in PICS}
if err: print("LỖI", len(err)); print("\n".join(err[:60]))
J = lambda o, f: json.dump(o, open(f"{OUT}/data/{f}", "w"), ensure_ascii=False, separators=(",", ":"))
J({"mode": MODE, "stages": stages, "les": [{k: l[k] for k in ("id", "st", "tr", "ic", "t", "goal")} for l in L], "tests": [{k: t[k] for k in ("id", "tr", "t", "min", "d")} | {"n": len(t["it"])} for t in T], "P": P, "pr": PR, "stick": [], "pics": sorted(use), "w": {}, "gp": {}, "names": []}, "course.json")
J({l["id"]: l for l in L} | {t["id"]: t for t in T}, "lessons.json"); J(clips, "clips.json"); J({}, "say.json"); J([[n, base64.b64encode(open(f"{LEARN}/img/{n}.webp", "rb").read()).decode()] for n in sorted(use)], "pics.json")
print(MODE, len(L), "bài", len(T), "đề", sum(len(l["it"]) for l in L), "câu luyện", sum(len(t["it"]) for t in T), "câu đề", sum(map(len, clips.values())), "tiếng", len(use), "hình")
D = OUT + "/dist"; shutil.rmtree(D, ignore_errors=True); [os.makedirs(D + x) for x in ("/js", "/css", "/data", "/img")]
for f in ("core", "scene", "cast", "motion", "activities", "voice"): shutil.copy(f"{LEARN}/js/{f}.js", D + "/js/")
for f in ("speak", "people"): shutil.copy(f"{SPEAK}/js/{f}.js", D + "/js/")
for f in ("tasks", "exam", "home"): os.path.exists(f"{APP}/js/{f}.js") and shutil.copy(f"{APP}/js/{f}.js", D + "/js/")
for f in ("fonts", "scene", "app", "voice"): shutil.copy(f"{LEARN}/css/{f}.css", D + "/css/")
for f in ("speak", "pro"): shutil.copy(f"{SPEAK}/css/{f}.css", D + "/css/")
if os.path.exists(APP + "/css/exam.css"): shutil.copy(APP + "/css/exam.css", D + "/css/")
shutil.copytree(LEARN + "/fonts", D + "/fonts"); [shutil.copy(f"{LEARN}/img/{n}.webp", D + "/img/") for n in ("books", "globe-showing-asia-australia", "backpack", "backhand-index-pointing-up", "blossom", "deciduous-tree", "evergreen-tree")]
for f in ("course", "lessons", "pics", "audio", "clips"): os.path.exists(f"{OUT}/data/{f}.json") and shutil.copy(f"{OUT}/data/{f}.json", D + "/data/")
os.symlink(OUT + "/audio", D + "/audio")
if os.path.exists(f"{APP}/index.html"):
    t = open(f"{APP}/index.html").read(); V = {"school": ("Ngữ Pháp và Luyện Đề", "33 bài ngữ pháp và mẹo giải đề cho học sinh trung học", "English grammar and exam skills for Vietnamese secondary-school students: rules with spoken examples, worked questions, practice with explanations, timed practice tests, spaced review and judged speaking.", "et-school-1"), "cert": ("Luyện Thi TOEIC và IELTS", "28 bài: từng phần thi, cách làm và bài luyện", "TOEIC and IELTS preparation for Vietnamese learners: every test part explained and modelled first, original practice questions with audio, timed mini tests, speaking and writing practice.", "et-cert-1")}[MODE]
    for k, v in zip(("@T@", "@S@", "@D@", "@K@"), V): t = t.replace(k, v)
    open(D + "/index.html", "w").write(t)
sys.exit(bool(err))
