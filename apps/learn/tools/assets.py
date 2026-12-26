"""List the pictures used by the course and check that each one exists in the icon set."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(__file__))
from course import load, CAST, ROOT
def pics(L):
    use = {}
    def u(n, w):
        if n and re.fullmatch(r"[a-z0-9-]+", n) and n not in CAST: use.setdefault(n, set()).add(w)
    for l in L.values():
        for s in l["ses"]:
            for x in s["snd"]: u(x["img"], l["id"])
            for a in s["acts"]:
                if a[0] in ("name",):
                    for q in re.findall(r"=([a-z0-9-]+)", " ".join(a[1:])): u(q, l["id"])
                for q in re.findall(r"#([a-z0-9-]+)", " ".join(a[1:])): u(q, l["id"])
                if a[0] == "read" and len(a) > 3: u(a[3], l["id"])
        for a in l["ask"]:
            for q in re.findall(r"#([a-z0-9-]+)", " ".join(a[1:])): u(q, l["id"])
        for k in ("story", "film"):
            for b in (l[k] or {"b": []})["b"]:
                for t in b["a"]:
                    m = re.match(r"-?([a-z0-9-]+?)(?=[@!^]|$)", t)
                    if m and not t.startswith("~"): u(m[1], l["id"] + "/" + k)
    return use
if __name__ == "__main__":
    _, L = load(); use = pics(L)
    d = json.load(open(sys.argv[1])); names = set(d["icons"]) | set(d.get("aliases", {}))
    bad = {k: sorted(v)[:3] for k, v in use.items() if k not in names}
    print(len(use), "thiếu", bad)
    open(sys.argv[2], "w").write(" ".join(sorted(k for k in use if k in names)))
