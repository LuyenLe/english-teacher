"""Pools of praise and encouragement. load(file, base) -> ({pool: [lines]}, [lines that are spoken])"""
import os
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "praise.txt")
def load(path=BASE):
    pools, spoken, cur, loud = {}, [], None, True
    for ln in open(path, encoding="utf-8"):
        s = ln.strip()
        if not s or s[0] == "#": continue
        if s[0] == "@":
            b = load()[0]
            for k in s[1:].split(): pools[k] = list(b[k]); spoken += b[k]
        elif s[0] == "[": cur = s.strip("[]"); loud = cur[-1] != "*"; cur = cur.rstrip("*"); pools[cur] = []
        else: pools[cur].append(s); loud and spoken.append(s)
    for k, v in pools.items(): assert len(v) == len(set(v)) and len(v) > 2, (path, k)
    return pools, list(dict.fromkeys(spoken))
