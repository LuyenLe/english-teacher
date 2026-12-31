"""Vietnamese guide voice from a private voice package that stays outside this repository.
APP_ROOT=... GIONG=x.npz NHE=x_nhe.npz python guide.py PACKAGE_DIR CACHE i/n [keys.json]
PACKAGE_DIR holds giong_doc.py, the two .npz files, ctc/ and ts/. Never copy any of it, or a recording, into the repository. At most four processes.

Every sentence is read whole. Where English belongs, the voice reads a stand-in syllable set off by commas, which is then cut out, so the Vietnamese around it keeps the melody of the full sentence."""
import json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from audio import ROOT, SR, NAMES, CHILD, h, pieces
STAND = "tắp"; NUMS = "không một hai ba bốn năm sáu bảy tám chín mười".split()

def units(text):
    """-> number of Vietnamese pieces, sentences to read: [(text with stand-ins, [(piece, first word, end word)])]"""
    U, cur, words, spans, n = [], "", 0, [], -1
    def end():
        nonlocal cur, words, spans
        if spans: U.append((cur.strip(), spans))
        cur, words, spans = "", 0, []
    for q in pieces(text):
        if q.startswith("{"): cur = cur.rstrip(); cur += (" " if not cur or cur[-1] in ",.:;!?" else ", ") + STAND; words += 1; continue
        if re.search(r"\w", q): n += 1
        for s in re.split(r"(?<=[.!?])(?<!\.\.\.)\s+", q):
            if re.search(r"\w", s):
                s = re.sub(r"\b\d+\b", lambda m: NUMS[int(m[0])] if int(m[0]) < 11 else m[0], s); k = len(re.sub(r"[^\w\s]", " ", s).split()); spans.append((n, words, words + k)); words += k
            cur += s if re.match(r"[,.!?:;]", s) else (", " if cur.endswith(STAND) else " ") + s
            if re.search(r"[.!?]\s*$", s) and not s.rstrip().endswith("..."): end()
    end(); return n + 1, [(re.sub(r"\s+", " ", u.replace("...", ",")).strip(" ,:") + ("" if u.rstrip()[-1] in ".!?" else "."), s) for u, s in U]

def main(pack, cache, part, only=None):
    import soxr
    from difflib import SequenceMatcher
    sys.path.insert(0, pack); cache = os.path.abspath(cache); os.makedirs(cache, exist_ok=True)
    say = json.load(open(ROOT + "/data/say.json")); clips = json.load(open(ROOT + "/data/clips.json")); i, n = map(int, part.split("/")); keys = json.load(open(only)) if only else list(dict.fromkeys(k for v in clips.values() for k in v if k[0] == "v"))
    os.chdir(pack); os.makedirs("ts", exist_ok=True); import types; T = types.ModuleType("giong_doc"); src = open("giong_doc.py").read(); a = "        if CHON: continue\n"; assert a in src
    exec(compile(src.replace(a, "        if CHON and CHON(b, t) < .599: continue\n"), "giong_doc.py", "exec"), T.__dict__)  # reading goes on until every word is heard as written, nine times at most
    todo = [k for j, k in enumerate(keys) if j % n == i - 1 and not os.path.exists(f"{cache}/{h(k)}.json")]; T.mo(); t0 = time.time(); bad = 0
    T.hoan = lambda t: None  # the finishing below is the package's own, without a second mp3 on the way
    ear = lambda x: soxr.resample(np.r_[np.zeros(2400, "f4"), x], SR, 48000); heard = lambda x: T.nghe(T.logp(ear(x)))[0]; ratio = lambda a, t: SequenceMatcher(None, T.sach(a), T.sach(t), autojunk=False).ratio()
    def clear(b, t):
        """Share of the Vietnamese words heard exactly as written; the stand-ins do not count."""
        A, B = ([w for w in T.sach(x).split() if w != STAND] for x in (t, T.nghe(T.logp(np.r_[np.zeros(4800, "f4"), b]))[0])); return .6 * sum(m.size for m in SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks()) / max(1, len(A))
    def sentence(t):
        """The best of at most nine readings, brought to the pace of the voice, with its faults."""
        p = T.tep(t)
        if not os.path.exists(p + ".npy"):
            T.CHON = clear
            if not os.path.exists(p + ".goc"): T.thu(t)
            o = json.load(open(p + ".goc")); c = np.frombuffer(T.subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p + ".flac", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").copy(); g = ratio(heard(c), t); best = None; pace = T.cham_lai(c, t)
            for luc, lan in ((.6, 0), (.6, 1), (.4, 2)):
                u = T.uon(c, t, o["nghe"], o["moc"], luc, lan, pace); d = ratio(heard(u), t)
                if best is None or d > best[0]: best = d, u
                if d >= g - .02: break
            c = best[1] if best[0] >= g - .05 else c; k = T.ke(T.rong(c) if len(T.sach(t).split()) > 3 else c.copy(), t); k = k if ratio(heard(k), t) >= best[0] - .06 else T.ke(c.copy(), t); c = k if ratio(heard(k), t) >= best[0] - .06 else c
            np.save(p + ".npy", np.asarray(c, "f4"))
        x = np.load(p + ".npy"); b = soxr.resample(x, SR, 48000); return x, {"mouth": T.lech_mieng(b, t), "nga": T.lech_nga(b, t), "nhe": T.lech_nhe(b, t), "heard": heard(x)}
    def trim(x, a, b):
        x = x[max(0, a):b]; on = np.where(np.abs(x) > .008)[0]
        if not len(on): return x[:0]
        x = x[max(0, on[0] - 240):on[-1] + 360].copy(); k = min(120, len(x) // 4); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
    for c, k in enumerate(todo):
        N, U = units(say.get(k[2:], k[2:])); P = [[] for _ in range(N)]; rep = []; ok = True
        for t, spans in U:
            x, r = sentence(t); W = T.sach(t).split(); m = T.moc_tieng(x, t) + [len(x) / SR]; e = np.convolve(x ** 2, np.ones(240) / 240, "same")
            def edge(w):
                """The quietest place just before word w."""
                if w <= 0: return 0
                if w >= len(W): return len(x)
                a, b = int(m[w - 1] * SR), int((m[w] + .02) * SR)
                if b - a < 480: return int(m[w] * SR)
                a += int(np.argmax(e[a:b])); f = e[a:b]; q = np.where(f <= max(f.min() * 1.5, 1e-6))[0]; return a + int(q[len(q) // 2])  # behind the loudest point of the word before
            for q, a, b in spans:
                y = trim(x, edge(a), edge(b)); P[q].append(y)
                if len(spans) > 1 or b < len(W) or a: r.setdefault("cut", []).append([" ".join(W[a:b]), heard(y) if len(y) > 2000 else ""])
            miss = 1 - ratio(r["heard"], t); r["miss"] = round(miss, 2); r["t"] = t; rep.append(r); ok = ok and miss < .35
        a = [np.concatenate([z for j, y in enumerate(p) for z in ((np.zeros(int(.48 * SR), "f4"), y) if j else (y,))]) for p in P]; bad += not ok or any(r["mouth"] or r["nga"] or r["nhe"] for r in rep)
        it = iter(a); a = [q[1:-1] if q.startswith("{") else next(it) for q in pieces(say.get(k[2:], k[2:])) if q.startswith("{") or re.search(r"\w", q)]
        np.save(f"{cache}/{h(k)}.npy", np.array(a + [None], dtype=object), allow_pickle=True); json.dump({"k": k, "ok": bool(ok), "heard": " / ".join(r["heard"] for r in rep), "check": rep}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False)
        print(part, c + 1, len(todo), k, [(r["mouth"], r["nga"], r["nhe"], r["miss"], r.get("cut")) for r in rep], round(time.time() - t0), flush=True)
    print(part, "xong", len(todo), "cần xem", bad, flush=True)
if __name__ == "__main__": main(*sys.argv[1:])
