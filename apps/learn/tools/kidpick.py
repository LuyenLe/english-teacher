"""Choose the best take of every child line (kidvoice.py), level it, keep its pitch inside a child's range and time its words.
APP_ROOT=... kidpick.py MODELS RAW CACHE i/n      (then audio.py pack CACHE)
A line no take of which is heard rightly is printed as THIẾU, so that kidvoice.py can read it again.
"""
import sys, os, json, glob, re, subprocess, difflib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
models, raw, cache, part = sys.argv[1:5]; sys.argv = sys.argv[:1]
import audio as A, kidvoice as Q
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
SR = A.SR; wm = WhisperModel(f"{models}/wh", device="cpu", compute_type="int8", cpu_threads=1); pad = np.zeros(6000, np.float32); NAMES = "Tim, Pat, Dot, Sam, Ben, Chip, Miss Kim, Nan, Belinda, Drew, Phil, Sophie, Duke."
def rd(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "<f4").copy()
def rub(x, o): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband={o}:formant=preserved:pitchq=quality", "-f", "f32le", "-"], input=x.astype("<f4").tobytes(), capture_output=True, check=True).stdout, "<f4").copy()
def pitch(x):
    """middle pitch of the voiced parts"""
    y = resample_poly(x, 1, 3); r = SR // 3; n = 400; o = []
    for a in range(0, len(y) - n, 160):
        f = y[a:a + n] * np.hanning(n)
        if np.sqrt((f ** 2).mean()) < .015: continue
        c = np.fft.irfft(np.abs(np.fft.rfft(f, 2048)) ** 2)[:n]; c = c / (c[0] + 1e-9) / (1 - np.arange(n) / n * .8); lo, hi = r // 650, r // 130; k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .45: o.append(r / k)
    return float(np.median(o)) if len(o) > 5 else 0
def trim(x):
    e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same")); on = np.where(e > .008)[0]; return x[max(0, on[0] - 700):on[-1] + 1800] if len(on) else x
K = sorted({k for v in json.load(open(A.ROOT + "/data/clips.json")).values() for k in v if k[:2] == "s:" and k.split(":")[1] in A.KID}); i, n = map(int, part.split("/")); miss = 0
for k in K[i::n]:
    f = f"{cache}/{A.h(k)}"; who, t = k[2:].split(":", 1); T = sorted(glob.glob(f"{raw}/{Q.name(k)}_?.wav"))
    if not T: continue
    if os.path.exists(f + ".json") and json.load(open(f + ".json")).get("n", 0) >= len(T): continue
    ref = [A.NUM.get(q, q) for q in A.norm(t)]; best = None
    for g in T:
        x = trim(rd(g)); x = x * (.09 / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-6)); seg, _ = wm.transcribe(resample_poly(np.concatenate([pad, x, pad]), 2, 3).astype(np.float32), language="en", beam_size=3, word_timestamps=True, condition_on_previous_text=False, initial_prompt=NAMES)
        ws = [w for s in seg for w in s.words if A.norm(w.word)]; got = [A.NUM.get(q, q) for w in ws for q in A.norm(w.word)]; r = difflib.SequenceMatcher(None, "".join(ref), "".join(got)).ratio(); r -= .3 * max(0, len(x) / SR / (.9 + len(t) / 9) - 1)
        # words after the last one of the line: cut them off
        pre = [difflib.SequenceMatcher(None, "".join(ref), "".join(A.NUM.get(z, z) for w in ws[:q] for z in A.norm(w.word))).ratio() for q in range(1, len(ws) + 1)]
        if pre and int(np.argmax(pre)) + 1 < len(ws) and max(pre) > .85 and max(pre) > pre[-1] + .015:
            ws = ws[:int(np.argmax(pre)) + 1]; got = [A.NUM.get(q, q) for w in ws for q in A.norm(w.word)]; r = max(pre) - .01; e = int((ws[-1].end - .25 + .16) * SR); x = x[:e].copy(); n9 = min(len(x), 1600); x[-n9:] *= np.linspace(1, 0, n9)
        if best is None or r > best[0]: best = (r, x, ws, " ".join(got))
        if r > .97: break
    r, x, ws, got = best; tk = t.split(); dur = len(x) / SR; m = pitch(x); lo, hi = (235, 350) if Q.WHO[who.rstrip("~")][0] == "b" else (250, 370); c = np.clip(hi / m, .72, 1) if m > hi else min(lo / m, 1.25) if 0 < m < lo else 1
    if len(ws) == len(tk): tm = [[max(0, w.start - .25), min(dur, w.end - .25)] for w in ws]
    else: le = [len(w) + 1.5 + 3 * (w[-1] in ".,!?") for w in tk]; q = np.concatenate([[0], np.cumsum(le)]) / sum(le) * dur; tm = [[float(a), float(b)] for a, b in zip(q, q[1:])]
    for q in range(1, len(tm)): tm[q][0] = max(tm[q][0], tm[q - 1][0] + .05)
    slow = .78 if who[-1] == "~" else 1
    if abs(c - 1) > .03 or slow != 1: x = rub(x, f"pitch={c:.3f}:tempo={slow}"); tm = [[a / slow, b / slow] for a, b in tm]
    if who.rstrip("~") == "robot": x = x * (.62 + .38 * np.sin(2 * np.pi * 70 * np.arange(len(x)) / SR)).astype(np.float32)
    x = x * (.09 / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-6)); x = x * min(1, .89 / np.abs(x).max()); ok = r >= .6
    np.save(f + ".npy", x.astype(np.float16)); json.dump({"k": k, "ok": bool(ok), "heard": got, "tm": [[float(a), float(b)] for a, b in tm], "r": round(r, 2), "n": len(T), "f0": round(m), "c": round(float(c), 2)}, open(f + ".json", "w"), ensure_ascii=False)
    if r < .85: miss += 1; print("THIẾU", round(r, 2), k, "|", got, flush=True)
print("xong", part, len(K[i::n]), "cần đọc lại", miss)
