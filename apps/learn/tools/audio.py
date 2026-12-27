"""DRAFT machine voices for every clip in data/clips.json, checked by machine listeners. No clip here is approved for teaching.

English: Kokoro-82M (Apache-2.0). Vietnamese: Piper voice vais1000 (data CC BY 4.0). Listeners: faster-whisper (MIT), wav2vec2 phoneme model (Apache-2.0).
audio.py make MODELS CACHE i/n [kinds]   then   audio.py pack CACHE
"""
import difflib, sys, os, json, re, hashlib, wave, io, subprocess, glob, time
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from phon import ipa, CMU, EXTRA, prons, ORDER
LEARN = os.path.abspath(os.path.join(os.path.dirname(__file__), "..")); REPO = os.path.abspath(LEARN + "/../.."); ROOT = os.path.abspath(os.environ.get("APP_ROOT", LEARN)); SR = 24000  # APP_ROOT: another app uses the same voices
src = open(REPO + "/tools/draft-audio/make_audio.py").read()
sys.path.insert(0, REPO + "/tools/content-authoring")
H = {"__name__": "h", "__file__": REPO + "/tools/draft-audio/make_audio.py"}; exec(compile(src, "h", "exec"), H)
shape, last_word, simple, distance = H["shape"], H["last_word"], H["simple"], H["distance"]
# who: (voice, speed, pitch)
V = {"": ("af_heart", 1, 1), "pip": ("af_sky", 1.02, 1.16), "pat": ("af_bella", 1, 1.08), "meg": ("af_jessica", 1, 1.12), "gus": ("am_puck", 1, 1.16), "rex": ("am_fenrir", 1.02, 1.04), "dad": ("am_michael", 1, 1), "mom": ("af_sarah", 1, 1),
     "gran": ("af_aoede", .94, .96), "quill": ("af_kore", 1, 1), "chip": ("am_liam", 1.02, 1.2), "king": ("am_onyx", .96, 1), "robot": ("am_echo", .95, 1.03), "girl": ("af_nova", 1, 1.12), "boy": ("am_liam", 1, 1.22), "man": ("am_adam", 1, 1),
     "dragon": ("am_fenrir", .95, .9), "snake": ("am_eric", .92, 1.05), "sheep": ("af_river", .98, 1.08), "mice": ("af_sky", 1.05, 1.28), "bee": ("af_nova", 1.05, 1.24), "owl": ("af_kore", .95, .95), "fox": ("am_eric", 1, 1.06), "snail": ("am_puck", .9, 1.12),
     "bear": ("am_onyx", .95, .94), "duck": ("am_puck", 1.05, 1.25), "cow": ("af_alloy", .92, .92), "monkey": ("am_liam", 1.06, 1.18), "horse": ("am_adam", 1, .95),
     "penguin": ("am_puck", 1, 1.22), "snowman": ("am_onyx", .98, 1.04), "turtle": ("am_eric", .85, .94), "elephant": ("am_onyx", .95, .88), "detective": ("am_eric", 1, 1),
     "pig": ("am_puck", .97, 1.12), "goat": ("am_eric", 1.02, 1.1), "tiger": ("am_fenrir", .97, .94), "lion": ("am_onyx", 1, .92), "panda": ("af_river", 1, 1.05), "crab": ("am_echo", 1.05, 1.14), "alien": ("am_echo", 1.03, 1.24), "hen": ("af_alloy", 1.04, 1.12), "rabbit": ("af_nova", 1.03, 1.18), "zebra": ("af_sarah", 1.02, 1.08),
     "octopus": ("am_michael", .98, 1.06), "dolphin": ("af_river", 1.03, 1.16), "whale": ("am_onyx", .88, .88), "lobster": ("am_adam", 1, 1.06), "fish": ("af_sky", 1, 1.2), "bat": ("am_liam", 1, 1.1), "bird": ("af_bella", 1.03, 1.2), "troll": ("am_onyx", .92, .86), "ogre": ("am_fenrir", .92, .86), "wizard": ("am_onyx", .95, 1.02), "witch": ("af_kore", .97, .97),
     "hero": ("am_michael", 1, .96), "hedgehog": ("am_puck", 1, 1.2), "squirrel": ("am_liam", 1.03, 1.24), "starfish": ("af_nova", .97, 1.2), "stone": ("am_onyx", .88, .84), "bug": ("af_bella", 1.02, 1.24), "chick": ("af_sky", 1.02, 1.3), "rooster": ("am_eric", 1, 1.02), "baby": ("af_sky", .95, 1.3), "dino": ("am_fenrir", .95, .88), "clock": ("am_echo", 1, 1.15),
     "lan": ("af_sky", 1, 1), "minh": ("am_puck", 1, 1), "emma": ("af_bella", 1, 1), "jack": ("am_fenrir", 1, 1.03), "sara": ("af_nova", 1, 1), "david": ("am_michael", 1, .97), "mia": ("af_jessica", 1, 1), "tom": ("am_echo", 1, .96), "grace": ("af_aoede", .96, .97), "ben": ("am_liam", 1, 1), "nora": ("af_kore", 1, 1), "coach": ("af_heart", 1, 1)}
# Children (6 to 8 years): a women's voice made smaller (third number: size of the throat and pitch together) and then raised to a child's pitch.
YOUNG = {"pip": ("af_heart", 1.04, 1.2, 285, 207), "gus": ("af_sarah", 1.02, 1.17, 262, 195), "rex": ("af_river", 1.02, 1.15, 252, 189), "chip": ("af_heart", 1.06, 1.24, 308, 207), "pat": ("af_bella", 1, 1.2, 290, 203), "meg": ("af_jessica", 1.02, 1.22, 315, 218),
         "boy": ("af_river", 1.04, 1.18, 268, 189), "girl": ("af_bella", 1.02, 1.22, 305, 203), "mice": ("af_jessica", 1.06, 1.27, 340, 218), "bee": ("af_heart", 1.06, 1.27, 335, 207), "chick": ("af_jessica", 1.02, 1.3, 350, 218), "baby": ("af_jessica", .95, 1.3, 350, 218), "bug": ("af_bella", 1.02, 1.26, 330, 203),
         "squirrel": ("af_sarah", 1.05, 1.26, 320, 195), "starfish": ("af_bella", .97, 1.23, 310, 203), "snail": ("af_river", .9, 1.16, 265, 189), "duck": ("af_sarah", 1.04, 1.22, 300, 195), "monkey": ("af_heart", 1.06, 1.2, 292, 207), "penguin": ("af_river", 1.02, 1.22, 290, 189), "fox": ("af_river", 1.02, 1.15, 260, 189),
         "pig": ("af_sarah", .98, 1.2, 278, 195), "goat": ("af_river", 1.02, 1.17, 262, 189), "bird": ("af_jessica", 1.03, 1.25, 325, 218), "crab": ("af_sarah", 1.04, 1.2, 285, 195), "alien": ("af_aoede", 1.03, 1.24, 300, 182), "fish": ("af_bella", 1, 1.24, 312, 203), "bat": ("af_river", 1.02, 1.2, 288, 189),
         "hedgehog": ("af_heart", 1.02, 1.23, 300, 207), "rabbit": ("af_bella", 1.03, 1.23, 308, 203), "zebra": ("af_sarah", 1.02, 1.19, 282, 195), "panda": ("af_river", 1, 1.16, 262, 189), "dolphin": ("af_bella", 1.02, 1.21, 298, 203)}
LIFT = {}
if not ROOT.endswith(("adults", "school", "cert")):
    for k, (v, sp, size, want, base) in YOUNG.items(): V[k] = (v, sp, size); LIFT[k] = LIFT[k + "~"] = round(want / base / size, 3)
def lift(x, k):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=pitch={k}:formant=preserved:pitchq=quality", "-f", "f32le", "-"], input=x.astype("<f4").tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").copy()
V.update({k + "~": (v, s * .74, p) for k, (v, s, p) in list(V.items()) if k})  # the same person, slowly
NAMES = {"Tim": "tˈɪm", "Pat": "pˈæt", "Dot": "dˈɑt", "Sam": "sˈæm", "Ben": "bˈɛn", "Kim": "kˈɪm", "Nan": "nˈæn", "tiger": "tˈaɪɡɚ", "robot": "ɹˈoʊbɑːt"}
FIX = {"ing": "ˈɪŋ", "the": "ðə", "a": "ə", "z": "zː", "un": "ˈʌn", "re": "ɹˈiː", "dis": "dˈɪs", "ful": "fəl", "less": "lˈɛs", "ly": "li", "ness": "nˈɛs", "ment": "mənt", "of": "ˈʌv", "to": "tˈuː", "read": "ɹˈiːd", "live": "lˈɪv", "wind": "wˈɪnd", "use": "jˈuːz", "tears": "tˈɪɹz", "I'm": "ˈaɪm"}
# natural fast speech: how it is said, and which full words it stands for (used when the result is listened to)
FAST = {"c'n": ("kən", "can"), "geta": ("ɡˈɛɾə", "get a"), "couldja": ("kˈʊdʒə", "could you"), "meetcha": ("mˈiːtʃə", "meet you"), "whaddaya": ("wˌʌɾəjə", "what do you"), "d'you": ("djə", "do you"), "ta": ("tə", "to"), "yer": ("jɚ", "your"), "ya": ("jə", "you"), "'em": ("əm", "them"), "useta": ("jˈuːstə", "used to"), "tryin'": ("tɹˈaɪɪn", "trying"), "goin'": ("ɡˈoʊɪn", "going"),
        "'bout": ("bˈaʊt", "about"), "when'd": ("wˈɛnd", "when did"), "diff'rence": ("dˈɪfɹəns", "difference"), "gonna": ("ɡənə", "going to"), "wanna": ("wˈɑːnə", "want to"), "lemme": ("lˈɛmi", "let me"), "gimme": ("ɡˈɪmi", "give me"), "lotta": ("lˈɑːɾə", "lot of"), "c'mon": ("kəmˈɑːn", "come on"), "where're": ("wˈɛɹɚ", "where are")}
FRE = re.compile(r"(?<![A-Za-z'])(" + "|".join(sorted(map(re.escape, FAST), key=len, reverse=True)) + r")(?![A-Za-z'])", re.I)
full = lambda t: FRE.sub(lambda m: FAST[m[1].lower()][1], t)
CHILD = not ROOT.endswith(("adults", "school", "cert"))
def pieces(t):
    """A guide line in recording pieces: English in {braces}, and in the children's apps every sentence on its own."""
    o = []
    for q in re.split(r"(\{[^}]*\})", t): o += re.split(r"(?<=[.!?])(?<!\.\.\.)\s+(?=\w)", q) if CHILD and q[:1] != "{" else [q]
    return o
h = lambda k: hashlib.sha1((("V" if CHILD and k[0] == "v" and len(pieces(k[2:])) > len(re.split(r"(\{[^}]*\})", k[2:])) else "Y" if k[:2] == "s:" and k.split(":")[1] in LIFT else "") + k).encode()).hexdigest()[:16]
norm = lambda t: re.sub(r"[^a-z0-9' ]+", " ", t.lower().replace("’", "'")).split()
NUM = dict(zip("0 1 2 3 4 5 6 7 8 9 10 12 15 20 24 90 100".split(), "zero one two three four five six seven eight nine ten twelve fifteen twenty twentyfour ninety hundred".split()))

def dig(t):
    """Same text with every spoken number as digits: "three oh five" and "305", "nine hundred dollars" and "$900"."""
    ONE = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split())} | {"oh": 0}; TEN = {w: 20 + 10 * i for i, w in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split())}
    t = re.sub(r"([$£])\s*([\d,.]*\d)", lambda m: m[2] + (" dollars" if m[1] == "$" else " pounds"), t.lower().replace("’", "'")); t = re.sub(r"(?<=\d)[ ]*[,.:-][ ]*(?=\d)", "", t); out, w, i = [], norm(t.replace("-", " ")), 0
    while i < len(w):
        q = w[i]
        if q in TEN or q in ONE or q == "double" and i + 1 < len(w) and w[i + 1] in ONE:
            if q == "double": out.append(str(ONE[w[i + 1]]) * 2); i += 2; continue
            v = TEN.get(q, ONE.get(q)); i += 1
            if q in TEN and i < len(w) and 0 < ONE.get(w[i], 0) < 10: v += ONE[w[i]]; i += 1
            if i < len(w) and w[i] == "hundred":
                v *= 100; i += 1
                if i + 1 < len(w) and w[i] == "and" and (w[i + 1] in TEN or w[i + 1] in ONE):
                    i += 1; v += TEN.get(w[i], ONE.get(w[i])); i += 1
                    if v % 100 >= 20 and i < len(w) and 0 < ONE.get(w[i], 0) < 10: v += ONE[w[i]]; i += 1
            out.append(str(v)); continue
        out.append(q); i += 1
    return re.sub(r"[^a-z0-9]", "", "".join(out))

FIXING = len(sys.argv) > 1 and sys.argv[1] == "fix"

def make(models, cache, part, kinds):
    import onnxruntime as ort
    from faster_whisper import WhisperModel
    from kokoro_onnx import Kokoro
    from scipy.signal import resample_poly
    from piper import PiperVoice, SynthesisConfig
    os.makedirs(cache, exist_ok=True)
    EXTRA.update({k: [v.split()] for k, v in json.load(open(LEARN + "/content/pron.json")).items()})
    clips = json.load(open(ROOT + "/data/clips.json")); first = {}
    for c in ["common"] + (ORDER if ROOT == LEARN else [c for c in clips if c != "common"]):
        for k in clips.get(c, []): first.setdefault(k, c)
    lv = {c: int(s["st"][1]) for c, s in ((x["id"], x) for x in json.load(open(ROOT + "/data/course.json"))["les"])} | {t["id"]: 5 for t in json.load(open(ROOT + "/data/course.json")).get("tests", [])}
    SAY = json.load(open(ROOT + "/data/say.json"))
    i, n = map(int, part.split("/"))
    todo = [k for j, k in enumerate([k for k in first if k[0] in kinds]) if j % n == i - 1 and not os.path.exists(f"{cache}/{h(k)}.json")]
    if FIXING: todo = [k for j, k in enumerate([k for k in first if k[0] in kinds and os.path.exists(f"{cache}/{h(k)}.json") and not json.load(open(f"{cache}/{h(k)}.json"))["ok"]]) if j % n == i - 1]
    so = ort.SessionOptions(); so.intra_op_num_threads = 1
    K = Kokoro.from_session(ort.InferenceSession(f"{models}/km/kokoro-v1.0.onnx", so), f"{models}/km/voices-v1.0.bin")
    w2v = ort.InferenceSession(f"{models}/w2v/m.onnx", so); vocab = {v: q for q, v in json.load(open(f"{models}/w2v/vocab.json")).items()}
    wm = WhisperModel(f"{models}/wh", device="cpu", compute_type="int8", cpu_threads=1) if set(kinds) & set("swx") else None
    wv = WhisperModel(f"{models}/whs", device="cpu", compute_type="int8", cpu_threads=1) if "v" in kinds else None
    pv = PiperVoice.load(f"{models}/vi/vi_VN-vais1000-medium.onnx") if "v" in kinds else None
    if pv: pv.session = ort.InferenceSession(f"{models}/vi/vi_VN-vais1000-medium.onnx", so)
    pad = np.zeros(6000, np.float32); f16 = lambda a: resample_poly(a, 2, 3).astype(np.float32)
    def frames(a):
        x = f16(a); x = (x - x.mean()) / np.sqrt(x.var() + 1e-7); return w2v.run(None, {w2v.get_inputs()[0].name: x[None]})[0][0].argmax(-1)
    def phones(a):
        o, p = [], -1
        for t in frames(a):
            if t != p and t > 3: o.append(vocab[t])
            p = t
        return "".join(o)
    def kok(t, voice="af_heart", speed=.85, ph=False): return np.asarray(K.create(t, voice=voice, speed=speed, lang="en-us", is_phonemes=ph)[0], np.float32)
    def one(p, sp, car): x = kok(car.format(p), speed=sp, ph=True); return shape(last_word(x) if len(car) > 4 else x)
    def say_ph(p, simple_ref=None):
        best = None; ref = simple(simple_ref or p)
        for vo, sp, car in (("af_heart", .8, "{}."), ("af_heart", .8, "lˈɪsən. {}."), ("af_bella", .8, "{}."), ("af_heart", .7, "wˈʌn wˈɜːd, {}."), ("af_sarah", .8, "{}."), ("af_bella", .7, "lˈɪsən. {}."), ("am_michael", .8, "{}."), ("af_heart", .95, "{}.")):
            x = kok(car.format(p), vo, sp, True); x = shape(last_word(x) if len(car) > 4 else x); g = simple(phones(np.concatenate([pad, x, pad]))); d = distance(ref, g)
            if best is None or d < best[0]: best = (d, x, g)
            if d == 0: return best
        return best
    def en_make(text, who, lev, f=1):
        vo, sp, pi = V[who]; t = re.sub(r"[\"“”_]", "", text).replace("“", ""); t = re.sub(r"\b(THAT|IS|ME|KING|AND|FRIEND|COPS)\b", lambda m: m[0].lower(), t)
        base = ((.92, .92, .94, .96, .97, .98, 1) if ROOT.endswith(("adults", "school", "cert")) else (.8, .8, .84, .88, .92, .95, .97, .97))[min(lev, 6 if ROOT.endswith(("adults", "school", "cert")) else 7)] * sp / pi; x = kok("".join(FAST[q.lower()][0] if q.lower() in FAST else re.match(r"\s*", q)[0] + K.tokenizer.phonemize(q.strip(), "en-us") + re.search(r"\s*$", q)[0] if q.strip() else q for q in FRE.split(t)), vo, base * f, True) if ROOT.endswith(("adults", "school", "cert")) and FRE.search(t) else kok(t, vo, base * f); on = np.where(np.abs(x) > .01)[0]
        return x[max(0, on[0] - 400):on[-1] + 900] if len(on) else x
    def en(text, who, lev, x=None, ws=None):
        vo, sp, pi = V[who]; ref = norm(full(re.sub(r"[\"“”_]", "", text)) if ROOT.endswith(("adults", "school", "cert")) else re.sub(r"[\"“”_]", "", text)); best = None
        for f in (.97, .86):
            if ws is not None: best = (distance([NUM.get(q, q) for q in ref], [NUM.get(q, q) for w in ws for q in norm(w.word)]), x, ws, " ".join(w.word for w in ws)); break
            x = en_make(text, who, lev, f)
            seg, _ = wm.transcribe(f16(np.concatenate([pad, x, pad])), language="en", beam_size=2, word_timestamps=True, condition_on_previous_text=False)
            ws = [w for s in seg for w in s.words]; got = [NUM.get(q, q) for w in ws for q in norm(w.word)]
            if ROOT.endswith(("adults", "school", "cert")): got = norm(full(" ".join(got)))
            d = 0 if "".join(ref) == "".join(got) else distance([NUM.get(q, q) for q in ref], got)
            if best is None or d < best[0]: best = (d, x, ws, " ".join(got))
            if d == 0: break
        d, x, ws, got = best; tk = text.split(); dur = len(x) / SR
        ws2 = [w for w in ws if norm(w.word)]
        if len(ws2) == len(tk): tm = [[max(0, w.start - .25), min(dur, w.end - .25)] for w in ws2]
        else:
            le = [len(w) + 1.5 + 3 * (w[-1] in ".,!?") for w in tk]; c = np.concatenate([[0], np.cumsum(le)]) / sum(le) * dur; tm = [[float(a), float(b)] for a, b in zip(c, c[1:])]
        for q in range(1, len(tm)): tm[q][0] = max(tm[q][0], tm[q - 1][0] + .05)
        if pi != 1: x = resample_poly(x, 100, int(round(100 * pi))).astype(np.float32); tm = [[a / pi, b / pi] for a, b in tm]
        if who in LIFT: x = lift(x, LIFT[who])
        if who == "robot": tt = np.arange(len(x)) / SR; x = x * (.55 + .45 * np.sin(2 * np.pi * 70 * tt)).astype(np.float32)
        x = x * (.09 / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-6)); x = x * min(1, .89 / np.abs(x).max())
        return x, tm, d, max(1, len(ref) // 6), got
    def word(w):
        lw = w.lower()
        if " " in w: x, tm, d, m, got = en(w, "", 0) if wm else (shape(kok(w + ".", speed=.8)), 0, 0, 1, ""); return x, d <= m, got
        p = FIX.get(w) or FIX.get(lw) or (ipa(prons(lw)[0]) if prons(lw) else None)
        if not p: return shape(kok(w + ".", speed=.8)), True, "đọc theo chữ"
        d, x, g = say_ph(p); ok = d <= (0 if len(simple(p)) < 4 else 1 if len(simple(p)) < 7 else 2)
        if not ok:  # second listener: does the word model write the word itself?
            for y in (x, shape(last_word(kok(f"lˈɪsən. {p}.", speed=.85, ph=True))), shape(kok(p + ".", "af_bella", .85, True)), shape(kok(p + ".", "af_sarah", .85, True))):
                got = "".join(norm(" ".join(s.text for s in wm.transcribe(f16(np.concatenate([pad, y, pad])), language="en", beam_size=3, condition_on_previous_text=False)[0])))
                if got == lw.replace("'", "'") or any(ipa(a) == p for a in prons(got) or []): return y, True, g + " / nghe chữ: " + got
        return x, ok, g
    def viet(t):
        t = re.sub(r"\b(%s)\b" % "|".join(NAMES), lambda m: f"[[{NAMES[m[1]]}]]", t); best = None; t = t.replace("...", ",")
        ref = re.sub(r"[^\w ]", "", re.sub(r"\[\[.*?\]\]", "", t).lower()).split()
        for q, (ls, ns) in enumerate(((1.22, .5), (1.3, .4), (1.15, .55), (1.22, .6))):
            b = io.BytesIO(); w = wave.open(b, "wb"); pv.synthesize_wav(t, w, syn_config=SynthesisConfig(length_scale=ls, noise_scale=ns)); w.close(); b.seek(0); w = wave.open(b)
            x = resample_poly(np.frombuffer(w.readframes(9 ** 9), "<i2").astype(np.float32) / 32768, 160, 147).astype(np.float32)
            on = np.where(np.abs(x) > .012)[0]; x = x[max(0, on[0] - 400):on[-1] + 900]
            if len(ref) < 4: best = (1, x, "quá ngắn, không nghe lại"); break
            seg, _ = wv.transcribe(f16(x), language="vi", beam_size=1, condition_on_previous_text=False); got = re.sub(r"[^\w ]", "", " ".join(s.text for s in seg).lower()).split()
            d = distance(ref, got) / max(1, len(ref))
            if best is None or d < best[0]: best = (d, x, " ".join(got))
            if d <= .25 or len(ref) < 4 or q > 1: break
        d, x, got = best; return x * min(.085 / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-6), .89 / np.abs(x).max()), d, got
    def vn_make(t, f=1):
        t = re.sub(r"\b(%s)\b" % "|".join(NAMES), lambda m: f"[[{NAMES[m[1]]}]]", t).replace("...", ",")
        b = io.BytesIO(); w = wave.open(b, "wb"); pv.synthesize_wav(t, w, syn_config=SynthesisConfig(length_scale=1.22 / f, noise_scale=.5 if f == 1 else .35)); w.close(); b.seek(0); w = wave.open(b)
        x = resample_poly(np.frombuffer(w.readframes(9 ** 9), "<i2").astype(np.float32) / 32768, 160, 147).astype(np.float32); on = np.where(np.abs(x) > .012)[0]
        return x[max(0, on[0] - 400):on[-1] + 900], re.sub(r"[^\w ]", "", re.sub(r"\[\[.*?\]\]", "", t).lower()).split()
    def together(ks, f=1):
        """First listen: several clips share one 28 second window. Only clear matches are kept, the rest get the full check on their own."""
        from types import SimpleNamespace as NS
        done = set()
        for kind, mod, lang in (("s", wm, "en"), ("v", wv, "vi")):
            grp, buf, pos = [], [], 0
            def flush():
                nonlocal grp, buf, pos
                if len(grp) > 1:
                    seg, _ = mod.transcribe(f16(np.concatenate(buf)), language=lang, beam_size=2, word_timestamps=True, condition_on_previous_text=False); W = [w for q in seg for w in q.words]
                    for k, x, a, ref in grp:
                        ws = [NS(word=w.word, start=w.start - a + .25, end=w.end - a + .25) for w in W if a - .45 < (w.start + w.end) / 2 < a + len(x) / SR + .45]
                        if kind == "s":
                            who, t = k[2:].split(":", 1); y, tm, d, m, got = en(t, who, lv.get(first[k], 0), x, ws)
                            if d == 0: np.save(f"{cache}/{h(k)}.npy", y.astype(np.float16)); json.dump({"k": k, "ok": True, "heard": got, "tm": tm}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False); done.add(k)
                        else:
                            got = re.sub(r"[^\w ]", "", " ".join(w.word for w in ws).lower()).split(); d = distance(ref, got) / max(1, len(ref))
                            if d <= .25: y = x * min(.085 / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-6), .89 / np.abs(x).max()); np.save(f"{cache}/{h(k)}.npy", np.array([y.astype(np.float32), None], dtype=object), allow_pickle=True); json.dump({"k": k, "ok": True, "heard": " ".join(got)}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False); done.add(k)
                grp, buf, pos = [], [np.zeros(int(.4 * SR), np.float32)], .4
            flush()
            for k in ks:
                if k[0] != kind or kind == "v" and ("{" in SAY.get(k[2:], k) or len(pieces(k[2:])) > 1): continue
                try: x, ref = (en_make(*k[2:].split(":", 1)[::-1], lv.get(first[k], 0), f), None) if kind == "s" else vn_make(k[2:], f)
                except Exception as e: print("LỖI", k, repr(e)[:100]); continue
                if pos + len(x) / SR + 1 > 28: flush()
                grp.append((k, x, pos, ref)); buf += [x, np.zeros(int(1 * SR), np.float32)]; pos += len(x) / SR + 1
            flush()
        return done
    old = {"S": "s", "AE": "a", "T": "t", "P": "p", "IH": "i", "N": "n", "M": "m", "D": "d", "G": "g", "AA": "o", "K": "k", "EH": "e", "AH": "u", "R": "r", "HH": "h", "B": "b", "F": "f", "L": "l", "JH": "j", "V": "v", "W": "w", "Y": "y", "Z": "z", "K S": "x", "SH": "sh", "CH": "ch"}
    cut = {"TH": ("mˈæθ", "θ"), "DH": ("bɹˈiːð", "ð"), "NG": ("sˈɪŋ", "ŋ"), "NG K": ("θˈɪŋk", "ŋ")}
    def rd(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True).stdout, "<f4").copy()
    def phoneme(p):
        if p in old: return rd(f"{REPO}/content-drafts/audio/aud-ph-{old[p]}.mp3"), True, "bản đã có"
        if p == "TH":
            for w, sp in (("θˈɪn", .7), ("θˈʌm", .7), ("θˈɪk", .6), ("bˈæθ", .7), ("tˈuːθ", .7), ("θˈɔː", .6)):
                x = np.concatenate([pad, shape(kok(w + ".", speed=sp, ph=True)), pad]); fr = [vocab.get(v, "") for v in frames(x)]; ix = [q for q, v in enumerate(fr) if v == "θ"]
                if not ix: continue
                a, e = (6000, None) if w[0] == "θ" else (None, len(x) - 6000)
                if a: nx = [q for q, v in enumerate(fr) if q > ix[0] and v and v not in "θ" and len(v) and v[0] not in "<["]; e = int((ix[-1] + (nx[0] if nx else ix[-1] + 1)) / 2 * 480)
                else: pv0 = [q for q, v in enumerate(fr[:ix[0]]) if v and v[0] not in "<["]; a = int((pv0[-1] * .3 + ix[0] * .7) * 480) if pv0 else ix[0] * 480
                y = x[a:e].copy()
                if len(y) < 1500: continue
                f = min(300, len(y) // 5); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); y = np.concatenate([y, y[f:]]) if len(y) < 4000 else y
                return shape(y, rms=.05), True, f"cắt từ {w}"
            return np.zeros(2400, np.float32), False, "không cắt được"
        if p in cut:
            w, t = cut[p]
            for sp in (.6, .7, .8):
                x = np.concatenate([pad, shape(kok(w + ".", speed=sp, ph=True)), pad]); fr = frames(x); ix = [q for q, v in enumerate(fr) if vocab.get(v) == t]
                if ix:
                    pv0 = [q for q, v in enumerate(fr[:ix[0]]) if v > 3][-1]; a = int((pv0 * .35 + ix[0] * .65) * 480 * 1.0); y = x[a:-6000]; f = min(400, len(y) // 5); y[:f] *= np.linspace(0, 1, f); return shape(y, rms=.06 if p != "NG" else .09), True, f"cắt từ {w}"
            return np.zeros(2400, np.float32), False, "không cắt được"
        if p == "K W": x = shape(kok("kwə.", speed=.8, ph=True)); return x, True, "kwə"
        q = ipa([a + ("1" if a in ("EY", "AY", "OW", "UW", "UH", "IY", "AO", "AA", "ER", "EH", "IH", "OY", "AW") else "0" if a == "AH" else "") for a in p.split()]); d, x, g = say_ph(q); return x, d <= 1, g
    if FIXING:
        names = "Tim, Pat, Dot, Sam, Ben, Chip, Miss Kim, Nan."
        more = [(v, sp, c) for sp in (.75, .85) for v, c in (("af_nova", "{}."), ("am_puck", "{}."), ("af_kore", "{}."), ("af_aoede", "{}."), ("am_adam", "{}."), ("af_sky", "{}."), ("af_nova", "lˈɪsən. {}."), ("am_fenrir", "{}."), ("af_heart", "{}!"), ("af_bella", "ðə wˈɜːd ɪz {}."))]
        for k in todo:
            kind, body, best = k[0], k[2:], None
            if kind in "wx":
                w = body.split(":")[0]; p = (FIX.get(w) or FIX.get(w.lower()) or ipa(prons(w.lower())[0])) if kind == "w" else ipa(body.split(":")[1].split()); ref = simple(p); lim = 0 if len(ref) < 5 else 1
                for vo, sp, car in more:
                    x = kok(car.format(p), vo, sp, True); x = shape(last_word(x) if len(car) > 4 else x); g = simple(phones(np.concatenate([pad, x, pad]))); d = distance(ref, g)
                    if best is None or d < best[0]: best = (d, x, g, vo)
                    if d == 0: break
                    if kind == "w":  # second listener writes down what it hears
                        got = "".join(norm(" ".join(q.text for q in wm.transcribe(f16(np.concatenate([pad, x, pad])), language="en", beam_size=3, condition_on_previous_text=False)[0])))
                        if got == w.lower() or w == "a" and got in ("uh", "ah"): best = (0, x, g + " / nghe chữ: " + got, vo); break
                    if d == 1 and len(g) == len(ref) and vo in ("af_heart", "af_nova", "am_puck", "af_kore"):
                        # The listener often writes a made-up syllable as a real word (mep, map). So say both and compare: the clip must lean to the target sound more than its rival does.
                        i0 = next(i for i in range(len(ref)) if ref[i] != g[i]); a, r = ref[i0], g[i0]; r = {"e": "ɛ"}.get(r, r); ids = {c: q for q, c in vocab.items()}
                        if a == r: best = (0, x, g, vo); break
                        if p.count(a) == 1 and a in ids and r in ids:
                            def lean(y): z = f16(np.concatenate([pad, y, pad])); z = (z - z.mean()) / np.sqrt(z.var() + 1e-7); L = w2v.run(None, {w2v.get_inputs()[0].name: z[None]})[0][0]; q = L[:, ids[a]] - L[:, ids[r]]; on = np.maximum(L[:, ids[a]], L[:, ids[r]]); return float(q[np.argsort(on)[-3:]].mean())
                            y = kok(car.format(p.replace(a, r)), vo, sp, True); y = shape(last_word(y) if len(car) > 4 else y); u, v2 = lean(x), lean(y); os.environ.get("DEBUG") and print("   ", k, vo, sp, g, a, r, round(u, 1), round(v2, 1), flush=True)
                            if u - v2 > 1.5: best = (0, x, f"{g}, so với {r}: {u:.1f} và {v2:.1f}", vo); break
                if best[0] <= lim: np.save(f"{cache}/{h(k)}.npy", best[1].astype(np.float16)); json.dump({"k": k, "ok": True, "heard": f"{best[2]} ({best[3]})"}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False)
            elif kind == "s":
                who, t = body.split(":", 1); ref = [NUM.get(q, q) for q in norm(full(t) if ROOT.endswith(("adults", "school", "cert")) else t)]; calm = t.replace("!", ".").replace("...", "."); vo0, sp0, pi0 = V[who]; keep = V[who]
                for txt, vo, f in ((t, vo0, 1), (calm, vo0, 1), (calm, vo0, .9), (calm, vo0, 1.1), (t, "af_heart", 1), (calm, "af_heart", .95), (calm, "am_michael", 1), (calm, "af_nova", 1), (calm, "am_puck", .95)):
                    if who in LIFT and vo[0] == "a" and vo[1] == "m": continue  # a man's voice cannot be raised to a child's
                    V[who] = (vo, sp0, pi0); x = en_make(txt, who, lv.get(first[k], 0), f); seg, _ = wm.transcribe(f16(np.concatenate([pad, x, pad])), language="en", beam_size=3, word_timestamps=True, condition_on_previous_text=False, initial_prompt=names); ws = [w for q in seg for w in q.words]; got = [NUM.get(q, q) for w in ws for q in norm(w.word)]
                    if ROOT.endswith(("adults", "school", "cert")): got = norm(full(" ".join(got)))
                    d = 0 if "".join(ref) == "".join(got) or got[:len(ref)] == ref and len(got) == len(ref) + 1 else distance(ref, got); ws = ws[:len(ref)] if d == 0 and len(got) == len(ref) + 1 else ws
                    if d and dig(t) == dig(" ".join(w.word for w in ws)): d = 0
                    if best is None or d < best[0]: best = (d, x, ws, V[who])
                    if d == 0: break
                V[who] = best[3]; y, tm, _, m, got = en(t, who, lv.get(first[k], 0), best[1], best[2]); V[who] = keep
                if best[0] <= (0 if len(ref) < 4 else max(1, len(ref) // 6)): np.save(f"{cache}/{h(k)}.npy", y.astype(np.float16)); json.dump({"k": k, "ok": True, "heard": got, "tm": tm}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False)
            elif kind == "v":
                xs, ok, got = [], True, []
                for q in pieces(SAY.get(body, body)):
                    if q.startswith("{"): xs.append(q[1:-1]); continue
                    if not re.search(r"\w", q): continue
                    q = q.strip(" ,:."); best = None
                    for f in (1, .9, .85, 1.1, .95, 1.05):
                        x, ref = vn_make(q + ("." if len(q) > 3 and q[-1] not in "?!" else ""), f); d = 1
                        if len(ref) < 4: best = (0, x, ""); break
                        g = re.sub(r"[^\w ]", "", " ".join(z.text for z in wv.transcribe(f16(np.concatenate([pad, x, pad])), language="vi", beam_size=4, condition_on_previous_text=False, initial_prompt="Pip, Pat, Meg, Gus, Rex kể chuyện cho bé.")[0]).lower()).split(); d = distance(ref, g) / len(ref)
                        if best is None or d < best[0]: best = (d, x, " ".join(g))
                        if d <= .25: break
                    xs.append((best[1] * min(.085 / (np.sqrt((best[1][np.abs(best[1]) > .02] ** 2).mean()) + 1e-6), .89 / np.abs(best[1]).max())).astype(np.float32)); got.append(best[2]); ok = ok and best[0] <= .5
                if ok: np.save(f"{cache}/{h(k)}.npy", np.array(xs + [None], dtype=object), allow_pickle=True); json.dump({"k": k, "ok": True, "heard": " / ".join(got)}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False)
                best = (ok, 0, " / ".join(got))
            print(k, best and best[0], best and (best[2] if kind != "s" else " ".join(w.word for w in best[2])), flush=True)
        return
    t0 = time.time(); done = set()
    for c, k in enumerate(todo):
        if c % 48 == 0:
            done = together(todo[c:c + 48])
            for f in (.93, 1.08): done |= together([q for q in todo[c:c + 48] if q not in done], f)
            print(part, c, len(todo), len(done), round(time.time() - t0), flush=True)
        if k in done: continue
        kind, body = k[0], k[2:]; tm = None
        try:
            if kind == "w": x, ok, got = word(body)
            elif kind == "x": w, p = body.split(":"); q = ipa(p.split()); d, x, got = say_ph(q); ok = d == 0 or (d <= 1 and len(q) > 5)
            elif kind == "n": x, ok, got = rd(f"{REPO}/content-drafts/audio/aud-ln-{body}.mp3"), True, "bản đã có"
            elif kind == "p": x, ok, got = phoneme(body)
            elif kind == "s": who, t = body.split(":", 1); x, tm, d, m, got = en(t, who, lv.get(first[k], 0)); ok = d <= m
            else:
                xs, ok, got = [], True, []
                for q in pieces(SAY.get(body, body)):
                    if q.startswith("{"): xs.append(q[1:-1])
                    elif re.search(r"\w", q): x, d, g = viet(q.strip(" ,:.") + ("." if len(q) > 3 else "")); xs.append(x); got.append(g); ok = ok and (d <= .67 or len(re.findall(r"\w+", q)) < 4)
                x = xs; got = " / ".join(got)
        except Exception as e: print("LỖI", k, repr(e)[:200], flush=True); continue
        if kind == "v": a = [q if isinstance(q, str) else q.astype(np.float32) for q in x]; np.save(f"{cache}/{h(k)}.npy", np.array(a + [None], dtype=object), allow_pickle=True)
        else: np.save(f"{cache}/{h(k)}.npy", x.astype(np.float16))
        json.dump({"k": k, "ok": bool(ok), "heard": got, **({"tm": tm} if tm else {})}, open(f"{cache}/{h(k)}.json", "w"), ensure_ascii=False)
    print(part, "xong", len(todo), round(time.time() - t0), flush=True)

GUIDE, GUIDE2, PAUSE = .85, .95, 1.0  # children's apps: the Vietnamese guide speaks 15% slower, with one second between two sentences
def slower(x, tempo=GUIDE):
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={tempo}:formant=preserved:pitchq=quality", "-f", "f32le", "-"], input=x.astype("<f4").tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4")
def settle(T, a):
    """Word times that fall in a silence move to the end of it, where the word is heard."""
    x = np.asarray(a, np.float32); q = np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, "same"))[::120] < .012; st = 120 / SR; runs, i = [], 0
    while i < len(q):
        if not q[i]: i += 1; continue
        k = i
        while k < len(q) and q[k]: k += 1
        if (k - i) * st >= .09 and k < len(q): runs.append((i * st, k * st))
        i = k
    o = []
    for n, t in enumerate(T):
        end = T[n + 1] if n + 1 < len(T) else len(x) / SR
        for u, v in runs:
            if u - .03 <= t < v and v < end - .04: t = v; break
        o.append(round(max(t, o[-1] + .02 if o else 0), 2))
    return o

def pack(cache, cache2=None):
    """One mp3 per lesson; data/audio.json gives [start, length, word times] of every clip."""
    from phon import G
    clips = json.load(open(ROOT + "/data/clips.json")); common = set(clips["common"]); bad = {}; tot = 0; IX = {}
    two = set([x["id"] for x in json.load(open(ROOT + "/data/course.json"))["les"]][1::2]) if cache2 else set()  # every other lesson has the second guide voice (voice2.py)
    if two: clips["common2"] = [k for k in clips["common"] if k[0] == "v"]
    def load(k, alt=0):
        f = f"{cache2 if alt else cache}/{h(k)}"
        if not os.path.exists(f + ".json"): return None, None
        m = json.load(open(f + ".json")); return np.load(f + ".npy", allow_pickle=k[0] == "v"), m
    slow = CHILD; SAY = json.load(open(ROOT + "/data/say.json")); V = {}
    def guide(k, alt=0):
        """Pieces of a guide line: sound, "one-second pause" (None) or the name of an English clip."""
        a, m = load(k, alt)
        if a is None or not m["ok"]: return
        T = [q for q in pieces(SAY.get(k[2:], k[2:])) if q.startswith("{") or re.search(r"\w", q)]; o = []; assert len(T) == len(a) - 1, k
        for i, (q, t) in enumerate(zip(a[:-1], T)):
            if i and (re.match(r"\s*[.!?]", t) or re.search(r"[.!?]\s*$", T[i - 1]) and not T[i - 1].rstrip().endswith("...")): o.append(None)
            o.append(q if isinstance(q, str) else slower(q, GUIDE2 if alt else GUIDE))
        V[k, alt] = o
    if slow:
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(4) as E: list(E.map(guide, sorted({k for v in clips.values() for k in v if k[0] == "v"}))); list(E.map(lambda k: guide(k, 1), sorted({k for c, v in clips.items() if c in two or c == "common2" for k in v if k[0] == "v"})))
        print("câu hướng dẫn", len(V), "giọng thứ hai", sum(a for _, a in V), "phải dùng giọng đầu:", [k for c, v in clips.items() if c in two or c == "common2" for k in v if k[0] == "v" and (k, 1) not in V][:20])
    def flat(k, alt=0):
        alt = alt if (k, 1) in V else 0; a, m = load(k, alt)
        if a is not None and not m["ok"] and k[:2] == "s:" and k.split(":")[1] in LIFT and m.get("tm"):  # a child's line that was heard nearly right keeps the child's voice
            u, v = ("".join(norm(q)) for q in (k.split(":", 2)[2], m["heard"]))
            if difflib.SequenceMatcher(None, u, v).ratio() >= .5: m = {**m, "ok": True}
        if (a is None or not m["ok"]) and k[:2] == "s:":  # short lines the listener could not confirm: join words that passed on their own
            o, tm, t = [], [], 0.0
            for q in re.findall(r"[A-Za-z']+|[,.!?]", k.split(":", 2)[2].replace("’", "'").replace("-", " ").replace("Patsat", "Pat sat")):
                if q in ",.!?": y = np.zeros(4800, np.float32)
                else:
                    c = ("n:" if len(q) == 1 and q != "A" and q != "a" else "w:") + q.lower(); y, _ = load(c)
                    if y is None or not _["ok"]: return None, m
                    y = np.concatenate([y.astype(np.float32), np.zeros(1700, np.float32)]); tm.append([t, t + len(y) / SR])
                o.append(y); t += len(y) / SR
            return (np.concatenate(o), {"ok": True, "tm": tm}) if tm else (None, m)
        if a is None or not m["ok"]: return None, m
        if k[0] != "v": return a.astype(np.float32), m
        o = []
        for q in V.get((k, alt), a[:-1]):
            if q is None: o.append(np.zeros(int(SR * PAUSE) - (3600 if o and len(o) > 1 and len(o[-1]) == 3600 else 0), np.float32)); continue
            if isinstance(q, str):
                lo = q.lower(); c = [f"w:{q}", f"w:{lo}", f"s::{q}"]
                if q[0] == "=": c = ["n:" + q[1]]
                elif (len(q) <= 2 or q in ("oo", "ing")) and lo in G: c = ["p:" + " ".join(z.rstrip("012") for z in G[lo][0][0])] + c
                y = next((flat(z)[0] for z in c if z[0] in "pn" and z in common or os.path.exists(f"{cache}/{h(z)}.json")), None)
                if y is None: return None, {"k": k, "heard": "thiếu tiếng Anh " + q}
                o += [np.zeros(2600, np.float32), y, np.zeros(3600, np.float32)]
            else: o.append(q)
        return np.concatenate(o), m
    os.makedirs(ROOT + "/audio", exist_ok=True)
    for c, ks in clips.items():
        pos, idx, buf = 0, {}, [np.zeros(3600, np.float32)]; pos = 3600
        for k in ks:
            if c[:6] != "common" and k in common: continue
            a, m = flat(k, c in two or c == "common2")
            if a is None: bad[k] = (m or {}).get("heard", "chưa làm"); continue
            e = [round(pos / SR, 3), round(len(a) / SR + .05, 3)]
            if m.get("tm"): e.append(settle([t[0] for t in m["tm"]], a))
            idx[k] = e; g = np.zeros(4800, np.float32); buf += [a, g]; pos += len(a) + len(g)
        x = np.concatenate(buf); f = f"{ROOT}/audio/{c}.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "40k", "-map_metadata", "-1", f], input=x.astype("<f4").tobytes(), check=True)
        IX[c] = idx; tot += os.path.getsize(f)
    json.dump(IX, open(ROOT + "/data/audio.json", "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump({"status": "machine voice, not approved", "failed": bad}, open(ROOT + "/data/audio-report.json", "w"), ensure_ascii=False, indent=1)
    print("gói", len(clips), f"{tot / 1e6:.1f} MB", "không dùng được", len(bad))

if __name__ == "__main__":
    pack(*sys.argv[2:4]) if sys.argv[1] == "pack" else make(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5] if len(sys.argv) > 5 else "pnwxsv")
