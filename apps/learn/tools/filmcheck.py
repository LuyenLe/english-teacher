"""Check the closing films: pictures, sounds, moves, and that whoever speaks is on the stage."""
import re, os
import course
R = course.ROOT; _, L = course.load(); pics = {f[:-5] for f in os.listdir(R + "/img")}; rd = lambda f: open(R + "/js/" + f, encoding="utf-8").read()
rigs = set(re.findall(r'^  "?([\w-]+)"?: *\{ (?:fur|skin)', rd("scene.js") + rd("cast.js"), re.M)); W = dict(re.findall(r'(\w+): "([\w-]+)"', re.search(r"const WHO = \{(.*?)\};", rd("scene.js"))[1]))
AN = "happy sad shock mad sleep hop pop shake spin dance fly wave bare sit stand lie back climb slide over point reach yes no".split(); FX = {a or b for a, b in re.findall(r"^  (\w+): \(\)|, (\w+): \(\) =>", rd("core.js"), re.M)}; bad = 0
def say(*a):
    global bad
    bad += 1; print(*a)
for c, l in L.items():
    on = set()
    for b in l["film"]["b"]:
        if b["bg"]: on = set()
        for t in b["a"]:
            if t[0] == "~": t[1:] in FX or say(c, "tiếng", t); continue
            if t[0] == "%": continue
            if t[0] == "&": continue
            q = re.fullmatch(r"([a-z-]+)\?([a-z0-9~-]+)", t)
            if q: (q[1] in on and q[2] in on) or say(c, "nhìn thứ chưa có", t); continue
            q = re.fullmatch(r"([a-z0-9-]+(?:~\d+)?)=([a-z-]+)(?:\^[\d.]+)?", t)
            if q: (re.sub(r"~\d+$", "", q[1]) in pics and q[2] in on and q[2] in rigs) or say(c, "cầm đồ", t); on.add(q[1]); continue
            h = re.fullmatch(r"([a-z-]+)\+([a-z-]+)", t)
            if h: (h[1] in pics and h[2] in on and h[2] in rigs) or say(c, "đội mũ", t); on.add(h[1]); continue
            m = re.match(r"(-?)((?:[LW]:[^@!^]+)|[a-z0-9-]+(?:~\d+)?)(.*)$", t)
            if m[1]: m[2] in on or say(c, "bỏ thứ chưa có", t); on.discard(m[2]); continue
            n = re.sub(r"~\d+$", "", m[2])
            if n[1:2] != ":" and n not in rigs and n not in pics: say(c, "thiếu hình", n)
            if m[2] not in on and "@" not in m[3]: say(c, "chưa đặt chỗ", t)
            for q in re.findall(r"!(\w+)", m[3]): q in AN or say(c, "động tác", t)
            on.add(m[2])
        w = b["w"]; a = W.get(w, w)
        if b["t"] and a not in on and not (w == "man" and on & {"man", "farmer"}): say(c, "người nói vắng mặt", w, b["t"][:40])
print("phim", len(L), "lỗi", bad)
