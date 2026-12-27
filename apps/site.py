#!/usr/bin/env python3
"""Copy the five built apps into docs/app/ so GitHub Pages can serve them.
Build the apps first (see each README), then: python3 apps/site.py"""
import os, re, shutil, sys
R = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(R, "..", "docs", "app")
APPS = {"chu-cai": ("learn", "input-latin-letters"), "tieu-hoc": ("speak/kids/dist", "locomotive"), "nguoi-lon": ("speak/adults/dist", "headphone"), "trung-hoc": ("exam/school/dist", "pencil"), "luyen-thi": ("exam/cert/dist", "trophy")}
KEEP = ("audio", "css", "data", "fonts", "img", "js")
for name, (src, ic) in APPS.items():
    s, d = os.path.join(R, src), os.path.join(D, name); n = size = 0; want = set()
    for k in KEEP:
        for b, _, fs in os.walk(os.path.join(s, k), followlinks=True):
            for f in fs:
                if f in ("clips.json",) or f.startswith((".", "_")): continue  # clips.json is only for tests
                rel = os.path.relpath(os.path.join(b, f), s); t = os.path.join(d, rel); want.add(rel)
                os.makedirs(os.path.dirname(t), exist_ok=True); shutil.copyfile(os.path.join(b, f), t); n += 1; size += os.path.getsize(t)
    h = open(os.path.join(s, "index.html"), encoding="utf-8").read(); h = re.sub(r'<meta name="claude:search"[^>]*>\n?', "", h)
    icon = f"img/{ic}.webp"
    if not os.path.exists(os.path.join(d, icon)):
        q = next((p for p in (os.path.join(R, x, "img", ic + ".webp") for x in ("learn", "speak/kids/dist", "speak/adults/dist", "exam/cert/dist")) if os.path.exists(p)), None)
        if q: shutil.copyfile(q, os.path.join(d, icon)); want.add(icon)
        else: print("thiếu hình", ic)
    h = h.replace("</title>", f'</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="{icon}">', 1)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(h); want.add("index.html"); want.add(icon)
    old = [os.path.relpath(os.path.join(b, f), d) for b, _, fs in os.walk(d) for f in fs]; extra = [x for x in old if x not in want]
    print(name, n + 1, "tệp", round(size / 1e6, 1), "MB", ("| tệp cũ còn lại: " + ", ".join(extra[:5])) if extra else "")
