#!/usr/bin/env python3
"""Copy the five built apps into docs/app/ so GitHub Pages can serve them.
Build the apps first (see each README), then: python3 apps/site.py"""
import hashlib, json, os, re, shutil, sys
R = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(R, "..", "docs", "app")
APPS = {"chu-cai": ("learn", "input-latin-letters"), "tieu-hoc": ("speak/kids/dist", "locomotive"), "nguoi-lon": ("speak/adults/dist", "headphone"), "trung-hoc": ("exam/school/dist", "pencil"), "luyen-thi": ("exam/cert/dist", "trophy")}
INFO = {"chu-cai": ("Xưởng chữ cái", "Trẻ 6–7 tuổi mới bắt đầu"), "tieu-hoc": ("Đoàn Tàu Nói", "Học sinh tiểu học"), "trung-hoc": ("Ngữ Pháp và Luyện Đề", "Học sinh trung học"), "luyen-thi": ("Luyện Thi TOEIC và IELTS", "Người luyện thi"), "nguoi-lon": ("Nghe Nói Mỗi Ngày", "Người lớn")}
KEEP = ("audio", "css", "data", "fonts", "img", "js")
for name, (src, ic) in APPS.items():
    s, d = os.path.join(R, src), os.path.join(D, name); n = size = 0; want = set(); H = hashlib.sha1()
    for k in KEEP:
        for b, ds, fs in os.walk(os.path.join(s, k), followlinks=True):
            ds.sort()
            for f in sorted(fs):
                if f in ("clips.json",) or f.startswith((".", "_")): continue  # clips.json is only for tests
                rel = os.path.relpath(os.path.join(b, f), s); t = os.path.join(d, rel); want.add(rel)
                os.makedirs(os.path.dirname(t), exist_ok=True); shutil.copyfile(os.path.join(b, f), t); H.update(open(t, "rb").read()); n += 1; size += os.path.getsize(t)
    h = open(os.path.join(s, "index.html"), encoding="utf-8").read(); h = re.sub(r'<meta name="claude:search"[^>]*>\n?', "", h)
    icon = f"img/{ic}.webp"
    if not os.path.exists(os.path.join(d, icon)):
        q = next((p for p in (os.path.join(R, x, "img", ic + ".webp") for x in ("learn", "speak/kids/dist", "speak/adults/dist", "exam/cert/dist")) if os.path.exists(p)), None)
        if q: shutil.copyfile(q, os.path.join(d, icon)); want.add(icon)
        else: print("thiếu hình", ic)
    h = h.replace("</title>", f'</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="{icon}">', 1)
    menu = [{"d": k, "t": t, "w": w, "ic": APPS[k][1], **({"here": 1} if k == name else {})} for k, (t, w) in INFO.items()]
    shutil.copyfile(os.path.join(R, "learn", "js", "menu.js"), os.path.join(d, "js", "menu.js")); want.add("js/menu.js")
    i = h.rindex("<script src="); i = h.index("</script>", i) + 9; h = h[:i] + f'\n<script>self.SITE = {json.dumps(menu, ensure_ascii=False)};</script>\n<script src="js/menu.js"></script>' + h[i:]
    # every file of one version is asked for by that version, so a browser never mixes old sound with a new list of sounds
    H.update(open(os.path.join(R, "learn", "js", "menu.js"), "rb").read()); v = H.hexdigest()[:8]; h = re.sub(r'((?:src|href)="(?:js|css)/[^"?]+)"', rf'\1?v={v}"', h)
    i = h.index("<script src="); h = h[:i] + f'<script>{{ const f = self.fetch.bind(self); self.fetch = (u, o) => f(typeof u === "string" && /^(data|audio)\\//.test(u) ? u + "?v={v}" : u, o); }}</script>\n' + h[i:]
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(h); want.add("index.html"); want.add(icon)
    old = [os.path.relpath(os.path.join(b, f), d) for b, _, fs in os.walk(d) for f in fs]; extra = [x for x in old if x not in want]
    print(name, n + 1, "tệp", round(size / 1e6, 1), "MB", ("| tệp cũ còn lại: " + ", ".join(extra[:5])) if extra else "")
