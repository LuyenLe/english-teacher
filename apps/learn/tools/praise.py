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

def hello(path):
    """English hellos of the friends at the start of a lesson, and the pictures of that scene."""
    import re
    t = open(path, encoding="utf-8").read(); who = re.findall(r'"(\w+)"', re.search(r"CHUMS = \[(.*?)\]", t)[1])
    return [f"s:{w}:{e}" for w in who for e in re.findall(r'\["([^"]+)", "', re.search(r"HELLO_EN = \[(.*?)\];", t)[1])], re.search(r'HELLO_PICS = "([^"]+)"', t)[1].split()


def titles(path):
    """content/titles.txt: film code -> (English name, Vietnamese name, pictures of the poster)"""
    o = {}
    for l in open(path, encoding="utf-8"):
        if l.strip() and l[0] != "%": c, e, v, q = [x.strip() for x in l.split("|")]; o[c] = (e, v, q.split())
    return o
