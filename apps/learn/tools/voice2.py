"""Second guide voice (Thái Sơn, VieNeu-TTS v3 Turbo, Apache 2.0), used in every other lesson. Machine voice, a draft like the first one.
APP_ROOT=... python voice2.py MODELS CACHE2 i/n [limit]   needs: vieneu, faster-whisper, scipy"""
import json, os, re, sys, time
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.signal import resample_poly
import audio
from audio import ROOT, SR, NAMES, h, pieces, distance

def second(clips):
    """Lessons that use the second voice, and the guide lines they need."""
    c = json.load(open(ROOT + "/data/course.json")); L = [x["id"] for x in c["les"]][1::2]
    return L, list(dict.fromkeys(k for b in ["common"] + L for k in clips.get(b, []) if k[0] == "v"))

def main(models, cache, part, limit=10 ** 9):
    from vieneu import Vieneu
    from faster_whisper import WhisperModel
    i, n = map(int, part.split("/")); os.makedirs(cache, exist_ok=True); say = json.load(open(ROOT + "/data/say.json")); clips = json.load(open(ROOT + "/data/clips.json"))
    todo = [k for j, k in enumerate(second(clips)[1]) if j % n == i - 1 and not os.path.exists(f"{cache}/{h(k)}.json")][:limit]
    if not todo: print(part, "xong 0"); return
    tts = Vieneu(precision="int8"); wv = WhisperModel(f"{models}/whs", device="cpu", compute_type="int8", cpu_threads=1); pad = np.zeros(4000, np.float32); t0 = time.time(); bad = 0; sec = 0
    clean = lambda t: re.sub(r"[^\w ]", " ", t.lower()).split(); names = set(clean(" ".join(NAMES)))
    def take(t, T):
        x = np.asarray(tts.infer(re.sub(r"\b(Dot|Pat|Sam|robot|tiger)\b", r"<en>\1</en>", t), voice="Thái Sơn", temperature=T), np.float32).reshape(-1); x = resample_poly(x, 1, 2).astype(np.float32); on = np.where(np.abs(x) > .005)[0]
        return x[max(0, on[0] - 1000):on[-1] + 1200] if len(on) else x
    def listen(P):
        """P: pieces, each with its newest take. Several share one 28 second window of the listener."""
        W, t = [[]], .4
        for p in P:
            if t + len(p["x"]) / SR + .9 > 28: W.append([]); t = .4
            p["at"] = t; W[-1].append(p); t += len(p["x"]) / SR + .9
        for G in W:
            y = np.concatenate([np.zeros(int(.4 * SR), np.float32)] + [z for p in G for z in (p["x"], np.zeros(int(.9 * SR), np.float32))])
            ws = [w for q in wv.transcribe(resample_poly(y, 2, 3).astype(np.float32), language="vi", beam_size=2, word_timestamps=True, condition_on_previous_text=False)[0] for w in q.words]
            for p in G:
                a, b = p["at"], p["at"] + len(p["x"]) / SR; g = clean(" ".join(w.word for w in ws if a - .4 < (w.start + w.end) / 2 < b + .4)); r = p["ref"]; sy = (b - a) / max(1, len(r))
                d = distance([w for w in r if w not in names], [w for w in g if w not in names]) / max(1, len(r)) + (0 if .1 < sy < (.85 if len(r) < 4 else .5) else 1)
                if p["best"] is None or d < p["best"][0]: p["best"] = (d, p["x"], " ".join(g))
    for c in range(0, len(todo), 24):
        L = []
        for k in todo[c:c + 24]:
            o = []
            for q in pieces(say.get(k[2:], k[2:])):
                if q.startswith("{"): o.append(q[1:-1])
                elif re.search(r"\w", q): t = q.strip(" ,:").replace("...", ","); o.append({"t": t if t[-1] in ".!?" else t + ".", "ref": clean(t), "best": None})
            L.append((k, o))
        P = [q for _, o in L for q in o if isinstance(q, dict)]
        for T in (.8, .6, .7, .9, .5):
            R = [p for p in P if p["best"] is None or p["best"][0] > (.15 if len(p["ref"]) > 3 else .01)]
            if not R: break
            for p in R: p["x"] = take(p["t"], T)
            listen(R)
        for k, o in L:
            B = [q["best"] for q in o if isinstance(q, dict)]; ok = all(q["best"][0] <= (.5 if len(q["ref"]) > 3 else 1) for q in o if isinstance(q, dict)); bad += not ok; sec += sum(len(b[1]) for b in B) / SR
            lev = lambda x: (x * min(.085 / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-6), .89 / np.abs(x).max())).astype(np.float32)
            np.save(f"{cache}/{h(k)}.npy", np.array([q if isinstance(q, str) else lev(q["best"][1]) for q in o] + [None], dtype=object), allow_pickle=True)
            json.dump({"k": k, "ok": ok, "heard": " / ".join(f"{b[2]} ({b[0]:.2f})" for b in B)}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False)
        print(part, min(c + 24, len(todo)), len(todo), "hỏng", bad, "giây tiếng", round(sec), "giây chạy", round(time.time() - t0), flush=True)
    print(part, "xong", len(todo), "hỏng", bad, flush=True)
if __name__ == "__main__": main(sys.argv[1], sys.argv[2], sys.argv[3], *(int(x) for x in sys.argv[4:5]))
