"""Vietnamese guide voice from a private voice package that stays outside this repository.
APP_ROOT=... GIONG=x.npz NHE=x_nhe.npz python guide.py PACKAGE_DIR CACHE i/n [keys.json]
PACKAGE_DIR holds giong_doc.py, the two .npz files, ctc/ and ts/. Never copy any of it, or a recording, into the repository. At most four processes.

Every sentence is read whole. Where English belongs, the voice reads a stand-in syllable set off by commas, which is then cut out, so the Vietnamese around it keeps the melody of the full sentence."""
import json, os, re, sys, time, unicodedata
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
    exec(compile(src.replace(a, "        if CHON and CHON(b, t) < (%s): continue\n" % (.599 if os.environ.get("STRICT") else .575)), "giong_doc.py", "exec"), T.__dict__)  # reading goes on until every word is heard as written, nine times at most; STRICT=1 for lines somebody complained about
    todo = [k for j, k in enumerate(keys) if j % n == i - 1 and not os.path.exists(f"{cache}/{h(k)}.json")]; T.mo(); t0 = time.time(); bad = 0
    T.hoan = lambda t: None  # the finishing below is the package's own, without a second mp3 on the way
    real = T.subprocess
    class Stretch:
        """Pace and pitch changes go through PSOLA: the package's phase vocoder blurs a first consonant (con is heard as không)."""
        def __getattr__(self, n): return getattr(real, n)
        def run(self, args, **k):
            f = next((q for q in args if str(q).startswith("rubberband=")), None)
            if not f: return real.run(args, **k)
            import parselmouth
            from parselmouth.praat import call
            q = dict(z.split("=") for z in f[11:].split(":")); x = np.frombuffer(k["input"], "<f4").astype("f8"); up, fast = float(q["pitch"]), float(q["tempo"])
            M = call(parselmouth.Sound(x, SR), "To Manipulation", .01, 120, 600); P = call(M, "Extract pitch tier"); call(P, "Multiply frequencies", 0, len(x) / SR, up); call([M, P], "Replace pitch tier")
            D = call("Create DurationTier", "d", 0, len(x) / SR); call(D, "Add point", 0, 1 / fast); call([M, D], "Replace duration tier"); y = call(M, "Get resynthesis (overlap-add)").values[0].astype("<f4")
            return types.SimpleNamespace(stdout=y.tobytes(), returncode=0)
    T.subprocess = Stretch()
    ear = lambda x: soxr.resample(np.r_[np.zeros(2400, "f4"), x], SR, 48000); heard = lambda x: T.nghe(T.logp(ear(x)))[0]; ratio = lambda a, t: SequenceMatcher(None, T.sach(a), T.sach(t), autojunk=False).ratio()
    def level(x, t, rate=SR, climb=1.6, top=5.5):
        """Syllables without a tone mark that climb like a "sắc" or sit far too high (bây heard as bấy): [(word, from, to, height, climb)], in seconds and semitones."""
        import parselmouth
        W = T.sach(t).split(); I = [i for i, w in enumerate(W) if w != STAND and not any(c in "\u0300\u0301\u0303\u0309\u0323" for c in unicodedata.normalize("NFD", w))]
        if not I: return []
        x = x if rate == SR else soxr.resample(x, rate, SR); m = T.moc_tieng(x, t) + [len(x) / SR]; y = parselmouth.Sound(x.astype("f8"), SR).to_pitch_ac(time_step=.005, pitch_floor=130, pitch_ceiling=600); tt = y.xs(); F = y.selected_array["frequency"]; e = np.convolve(np.abs(x), np.ones(480) / 480, "same"); o = []
        if not (F > 0).any(): return []
        mid = np.median(F[F > 0])
        for i in I:
            a, b = m[i] - .02, min(m[i + 1] - .03, m[i] + .4); J = np.where((tt >= a) & (tt < b))[0]
            if len(J) < 8: continue
            E = e[np.minimum(len(e) - 1, (tt[J] * SR).astype(int))]; q = int(np.argmin(E[:max(1, len(J) * 2 // 5)]))
            if E[q] < .6 * E.max(): J, E = J[q:], E[q:]  # the end of the word before does not count
            J = J[(F[J] > 0) & (E > .3 * E.max())]
            if len(J) < 8: continue
            f = 12 * np.log2(F[J] / mid); n = len(f); u, v, w = np.median(f[int(n * .15):int(n * .4) + 1]), np.median(f[int(n * .4):int(n * .7) + 1]), np.median(f[int(n * .7):int(n * .95) + 1])
            if w - u > climb and v - u > climb / 5 or v > top: o.append((i, float(tt[J[0]]), float(tt[J[-1]]), float(v), float(w - u)))
        return o
    def flatten(x, t, bad):
        """Bring the pitch of those syllables to a level tone, at most 3.5 semitones above the middle of the sentence."""
        import parselmouth
        from parselmouth.praat import call
        y = parselmouth.Sound(x.astype("f8"), SR); M = call(y, "To Manipulation", .01, 120, 600); P = call(M, "Extract pitch tier"); A = [(call(P, "Get time from index", i), call(P, "Get value at index", i)) for i in range(1, int(call(P, "Get number of points")) + 1)]; mid = np.median([v for _, v in A])
        call(P, "Remove points between", 0, y.duration)
        for a, v in A:
            for _, u, w, high, _ in bad:
                if u - .015 <= a <= w + .015: v = mid * 2 ** (min(3.5, max(-1, high - .5)) / 12)
            call(P, "Add point", a, v)
        call([M, P], "Replace pitch tier"); return call(M, "Get resynthesis (overlap-add)").values[0].astype("f4")  # the whole sentence at once: a join inside a vowel is heard as noise
    def breaks(x):
        """Places inside a steady voice where one cycle does not follow from the one before: heard as a crackle in the syllable."""
        import parselmouth
        x = x.astype("f8"); P = parselmouth.Sound(x, SR).to_pitch_ac(time_step=.0025, pitch_floor=130, pitch_ceiling=600); tt = P.xs(); pk = np.abs(x).max(); C = np.full(len(tt), np.nan)
        for k, (a, q) in enumerate(zip(tt, P.selected_array["frequency"])):
            n = int(SR / q) if q > 0 else 0; i = int(a * SR)
            if not n or i < n or i + 2 * n > len(x): continue
            u = x[i - n:i]
            if np.abs(u).max() < .2 * pk: continue
            C[k] = max(np.dot(u, v) / np.sqrt((u ** 2).sum() * (v ** 2).sum() + 1e-9) for v in (x[i - n + d:i + d] for d in range(int(n * .85), int(n * 1.15) + 1)))
        o = []
        for k in range(6, len(C) - 6):
            w = np.r_[C[k - 6:k - 3], C[k + 4:k + 7]]
            if C[k] < .88 and not np.isnan(w).any() and w.min() > .95 and (not o or tt[k] - o[-1] > .03): o.append(float(tt[k]))
        return o
    def rough(x, t):
        """Milliseconds of hoarse or broken voice (loud, low sound whose cycles do not repeat) beyond what the sentence may have: 3 a syllable, 15 more for a ngã or nặng tone or a stopped end. Does not trust the pitch tracker, which takes broken voice for a tone."""
        from scipy.signal import butter, sosfiltfilt
        x = np.r_[np.zeros(1200), x.astype("f8"), np.zeros(1200)]; y = sosfiltfilt(butter(4, 1500, "low", fs=SR, output="sos"), x); E, A = (np.sqrt(np.convolve(q ** 2, np.ones(480) / 480, "same"))[::120] for q in (y, x)); top = np.percentile(E, 95); ms = 0
        for k in range(10, len(E) - 10):
            if E[k] < .2 * top or E[k] < .6 * A[k]: continue
            i = k * 120; ms += 5 * (max(np.dot(y[i - n:i], y[i:i + n]) / np.sqrt((y[i - n:i] ** 2).sum() * (y[i:i + n] ** 2).sum() + 1e-12) for n in range(42, 180, 2)) < .82)
        W = T.sach(t).split(); return int(max(0, ms - 3 * len(W) - 15 * sum(bool(set(unicodedata.normalize("NFD", w)) & {"\u0303", "\u0323"}) or w[-1] in "ptc" or w.endswith("ch") for w in W)))
    def clear(b, t):
        """Share of the Vietnamese words heard exactly as written (the stand-ins do not count), less the level tones that climb, the breaks and the hoarse places."""
        A, B = ([w for w in T.sach(x).split() if w != STAND] for x in (t, T.nghe(T.logp(np.r_[np.zeros(4800, "f4"), b]))[0])); return .6 * sum(m.size for m in SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks()) / max(1, len(A)) - .15 * len(level(b, t, 48000)) - .04 * len(level(b, t, 48000, .8, 4)) - .02 * len(breaks(soxr.resample(b, 48000, SR))) - min(.12, .0015 * rough(soxr.resample(b, 48000, SR), t))
    def sentence(t):
        """The best of at most nine readings, brought to the pace of the voice, with its faults."""
        p = T.tep(t)
        if not os.path.exists(p + ".npy"):
            T.CHON = clear
            if not os.path.exists(p + ".goc"): T.thu(t)
            o = json.load(open(p + ".goc")); c = np.frombuffer(T.subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p + ".flac", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").copy(); pace = T.cham_lai(c, t); best = None; raw = len(breaks(c)); full = len(T.sach(t).split()) > 3
            def pace_(x, q):
                """Change of pace by joining pieces of the sound itself (WSOLA): no new sound is made, so nothing buzzes."""
                return x if abs(q - 1) < .015 else np.frombuffer(real.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={q:.4f}", "-f", "f32le", "-"], input=np.asarray(x, "<f4").tobytes(), capture_output=True, check=True).stdout, "<f4").copy()
            def tries():
                """The reading as it is, only its pace brought to that of the voice. Its pitch is touched only when a level tone climbs: every resynthesis is heard as noise."""
                for q in (pace, pace ** .5, 1): yield T.ke(pace_(c, q), t), 0
                bad = level(c, t, climb=.9, top=4.5)
                if bad: yield T.ke(pace_(flatten(c, t, bad), pace), t), .06
            for x, cost in tries():
                y = soxr.resample(x, SR, 48000); n = len(breaks(x)); d = (clear(y, t) + .02 * n) / .6 - cost - .01 * n - .04 * max(0, n - raw) + .3 * ratio(heard(x), t) - .1 * len(level(x, t, climb=.9, top=4.5)) - .15 * (len(T.lech_mieng(y, t)) + len(T.lech_nga(y, t)) + len(T.lech_nhe(y, t)))
                if best is None or d > best[0] + .01: best = d, x
                if d > 1.285: break
            c = best[1]
            np.save(p + ".npy", np.asarray(c, "f4"))
        x = np.load(p + ".npy"); b = soxr.resample(x, SR, 48000); return x, {"mouth": T.lech_mieng(b, t), "nga": T.lech_nga(b, t), "nhe": T.lech_nhe(b, t), "level": [(T.sach(t).split()[q[0]], round(q[3], 1), round(q[4], 1)) for q in level(x, t)], "breaks": breaks(x), "rough": rough(x, t), "heard": heard(x)}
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
            miss = 1 - ratio(r["heard"], t); r["miss"] = round(miss, 2); r["t"] = t; rep.append(r); ok = ok and miss < (.25 if len(W) > 3 else .35)
        a = [np.concatenate([z for j, y in enumerate(p) for z in ((np.zeros(int(.48 * SR), "f4"), y) if j else (y,))]) for p in P]; bad += not ok or any(r["mouth"] or r["nga"] or r["nhe"] or r["level"] or r["miss"] > .12 for r in rep)
        it = iter(a); a = [q[1:-1] if q.startswith("{") else next(it) for q in pieces(say.get(k[2:], k[2:])) if q.startswith("{") or re.search(r"\w", q)]
        np.save(f"{cache}/{h(k)}.npy", np.array(a + [None], dtype=object), allow_pickle=True); json.dump({"k": k, "ok": bool(ok), "heard": " / ".join(r["heard"] for r in rep), "check": rep}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False)
        print(part, c + 1, len(todo), k, [(r["mouth"], r["nga"], r["nhe"], r["level"], r["miss"], r.get("cut")) for r in rep], round(time.time() - t0), flush=True)
    print(part, "xong", len(todo), "cần xem", bad, flush=True)
if __name__ == "__main__": main(*sys.argv[1:])
