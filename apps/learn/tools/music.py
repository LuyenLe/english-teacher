"""Music of the children's apps, played by sampled instruments: six welcome tunes and the loops behind the home page, films and stories.
Tunes are written for this app. Sounds: FluidR3 GM (MIT licence) through FluidSynth. Usage: python3 learn/tools/music.py learn/audio/music [shout.wav ...] (it also writes the lengths into js/hello.js)
A loop is recorded twice in a row, so the app can loop from the middle of the first round to the middle of the second without a gap."""
import json, os, random, re, struct, subprocess, sys, tempfile
SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
CH = {"C": (48, 52, 55), "G": (43, 47, 50), "Am": (45, 48, 52), "F": (41, 45, 48), "Dm": (50, 53, 57), "Em": (40, 43, 47)}
# one token per eighth note, 60 = middle C, "." = rest or held note
HI = [
  dict(bpm=144, lead=(11, 78), key=0, ch="C F G C", sh=1, m="67 67 69 67 72 . 76 . 77 77 76 74 72 . 69 . 71 72 74 76 77 . 74 . 76 . 79 . 84 . . ."),
  dict(bpm=152, lead=(13, 73), key=2, ch="C Dm G C", sh=1, m="72 76 79 76 72 76 79 . 74 77 81 77 74 77 81 . 71 74 79 74 77 76 74 . 72 . 79 . 84 . . ."),
  dict(bpm=138, lead=(78, 9), key=-2, ch="C F G C", sw=.12, sh=1, m="72 . 72 74 . 76 . 79 . 77 . 76 . 74 72 . 74 . 74 76 . 77 . 74 76 . 79 . 84 . . ."),
  dict(bpm=140, lead=(12, 72), key=3, ch="C Am F C", sw=.3, sh=1, m="76 . 79 76 72 . 74 . 76 . 79 76 72 . 69 . 77 . 81 77 74 . 72 . 74 76 79 . 84 . . ."),
  dict(bpm=136, lead=(61, 9), key=0, ch="C C G C", sh=1, m="67 . 67 67 72 . 72 . 72 . 72 72 76 . 76 . 79 79 77 76 74 . 71 . 72 . 76 . 84 . . ."),
  dict(bpm=156, lead=(21, 13), key=1, ch="C G F C", sh=1, m="79 . 76 . 72 72 76 . 74 74 71 . 67 . 71 . 69 72 77 72 81 . 77 . 79 . 83 . 84 . . ."),
]
LOOP = {
  "home": dict(bpm=106, lead=(12, 73), key=0, ch="C G Am F C G F C", sw=.14, soft=1, m="76 . 79 . 76 74 72 . 74 . 79 . 74 . . . 72 . 76 . 72 71 69 . 72 74 72 . 69 . . . 76 . 79 . 76 74 72 . 74 76 77 . 79 . 74 . 77 . 76 . 74 . 71 . 72 . 76 . 72 . . ."),
  "film0": dict(bpm=122, lead=(71, 11), key=0, ch="C F C G C F G C", sw=.12, soft=1, m="72 . . 76 79 . 76 . 77 . . 76 74 . 72 . 76 . 72 . 67 . 72 . 74 . . . 71 . 74 . 72 . . 76 79 . 84 . 81 . 77 . 81 . 79 . 77 . 74 . 71 . 74 . 72 . . . 72 . . ."),
  "film1": dict(bpm=116, lead=(73, 45), key=-3, ch="C Am Dm G C Am F G", sw=.2, soft=1, m="79 . 76 . 72 . 76 . 81 . 76 . 72 . . . 77 . 74 . 77 81 77 . 79 . 74 . 71 . . . 79 . 76 . 79 . 84 . 81 . 79 . 76 . 72 . 77 . 76 . 74 . 72 . 74 . 71 . 67 . . ."),
  "film2": dict(bpm=128, lead=(46, 78), key=2, ch="F G C Am F G C C", soft=1, m="77 . 81 . 77 . 74 . 79 . 83 . 79 . 74 . 76 . 79 . 84 . 79 . 76 . 72 . 69 . . . 77 . 81 . 84 . 81 . 83 . 79 . 74 . 71 . 72 . 76 . 79 . 76 . 72 . . . 72 . . ."),
  "dance": dict(bpm=132, lead=(80, 11), key=0, ch="C Am F G C Am F C", sh=1, m="72 . 72 76 79 . 76 . 72 . 72 76 81 . 76 . 77 . 77 81 84 . 81 . 79 . 77 . 74 . 71 . 72 . 72 76 79 . 84 . 81 . 79 . 76 . 72 . 77 . 81 . 79 . 77 . 76 . 74 . 72 . . ."),
  "story": dict(bpm=84, lead=(46, 73), key=0, ch="F C Dm G F C G C", calm=1, m="77 . . . 81 . 79 . 76 . . . 72 . . . 74 . 77 . 76 . 74 . 71 . . . 74 . . . 77 . 81 . 84 . 81 . 79 . . . 76 . . . 74 . 71 . 74 . 77 . 76 . . . 72 . . ."),
}
def vlq(n):
    o = [n & 127]; n >>= 7
    while n: o.append(n & 127 | 128); n >>= 7
    return bytes(o[::-1])
def midi(path, bpm, prog, notes):
    ev = [(0, bytes([0xC0 | c, p])) for c, p in prog.items()]
    for t, d, c, n, v in notes: a, b = round(t * 480), round((t + d) * 480); ev += [(a, bytes([0x90 | c, n, v])), (max(b, a + 10), bytes([0x80 | c, n, 0]))]
    ev.sort(key=lambda e: (e[0], e[1][0] & 0xF0 != 0xC0, e[1][0] & 0xF0 == 0x90)); trk = b"\x00\xff\x51\x03" + round(6e7 / bpm).to_bytes(3, "big"); last = 0
    for t, b in ev: trk += vlq(t - last) + b; last = t
    trk += b"\x00\xff\x2f\x00"; open(path, "wb").write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480) + b"MTrk" + struct.pack(">I", len(trk)) + trk)
def arrange(T, bars, end, seed):
    """bars: which bar of the tune is played, in order. Channels: 0 lead, 1 second lead, 2 ukulele, 3 bass, 4 strings, 9 drums."""
    R = random.Random(seed); N = []; ch = T["ch"].split(); m = T["m"].split(); k = T["key"]; sw = T.get("sw", 0); calm = T.get("calm"); soft = T.get("soft")
    for j, b in enumerate(bars):
        c = CH[ch[b % len(ch)]]; last = end and j == len(bars) - 1; o = j * 4; at = lambda q: o + q / 2 + (sw / 2 if q % 2 else 0)
        for q in range(8):
            t = at(q); n = m[b * 8 + q]
            if n != ".":
                d = 1
                while q + d < 8 and m[b * 8 + q + d] == ".": d += 1
                v = R.randint(108, 120) if not (soft or calm) else R.randint(78, 90); N.append((t, d * .5 * .92, 0, int(n) + k, v)); N.append((t, d * .5 * .8, 1, int(n) + k - (12 if j % 2 == 0 and not end else 0), v - 22))
            if last and q > 4: continue
            if last and q == 4:
                for x in (60, 64, 67, 72, 76): N.append((t, 2.2, 2, x + k, 96)); N.append((t, 2.2, 4, x + k, 84))
                N += [(t, 1.6, 3, 36 + k, 110), (t, 1, 9, 49, 104), (t, .5, 9, 36, 118), (t, .3, 9, 39, 110)] + [(t + .06 * (y + 1), 1, 1, x + k, 78) for y, x in enumerate((84, 88, 91, 96))]; continue
            if calm:
                if q % 2 == 0: N.append((t, 1.4, 2, (c[(q // 2) % 3]) + 12 + k, R.randint(50, 60)))
                if q == 0: N.append((t, 3.8, 3, c[0] + k - (0 if c[0] < 46 else 12), 62)); N += [(t, 4, 4, x + 12 + k, 44) for x in c]
                continue
            if q % 4 == 0: N.append((t, .9, 3, c[0] - 12 + k + (0 if c[0] > 44 else 12), 92 if soft else 104))
            if q % 4 == 2: N.append((t, .9, 3, c[2] - 12 + k + (0 if c[2] > 49 else 12), 84 if soft else 98))
            # ukulele: down on the beat, up between the beats
            if q in (0, 2, 3, 5, 6, 7) if not soft else q % 2: N += [(t + .012 * i * (1 if q % 2 == 0 else -1) + .03, .32, 2, x + 12 + k, R.randint(62, 74) if soft else R.randint(76, 92)) for i, x in enumerate(c)]
            N.append((t, .1, 9, 82 if soft else 42, (40 if q % 2 else 30) if soft else (60 if q % 2 else 46)))
            if q % 4 == 0: N.append((t, .2, 9, 36, 62 if soft else 84))
            if q % 4 == 2: N.append((t, .2, 9, 39 if not soft else 37, 54 if soft else 88)); not soft and N.append((t, .2, 9, 38, 58))
        if end and j == len(bars) - 2: N += [(o + 3 + i / 4, .1, 9, 38, 80 + 9 * i) for i in range(4)]
        if T.get("sh") and j % 2 == 1: N.append((o + 3.5, .2, 9, 54, 90))
    return N
def render(T, N, out, secs, rate, shouts=(), gain=1.0):
    with tempfile.TemporaryDirectory() as d:
        calm = T.get("calm"); prog = {0: T["lead"][0], 1: T["lead"][1], 2: 46 if calm else 24, 3: 32 if calm or T.get("soft") else 58, 4: 48 if calm else 61}
        midi(d + "/a.mid", T["bpm"], prog, N); subprocess.run(["fluidsynth", "-ni", "-g", ".6", "-r", "44100", "-F", d + "/a.wav", SF, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ins, f, mix = [], [], "[0:a]"
        for i, (w, at, v) in enumerate(shouts): ins += ["-i", w]; f.append(f"[{i+1}:a]aresample=44100,aformat=channel_layouts=stereo,volume={v},adelay={int(at*1000)}|{int(at*1000)}[s{i}]"); mix += f"[s{i}]"
        f.append(f"[0:a]volume=1[m]"); fc = ";".join(f) + ";" + mix.replace("[0:a]", "[m]") + f"amix=inputs={len(shouts)+1}:normalize=0,atrim=0:{secs:.3f},afade=t=out:st={secs-.35:.3f}:d=0.35,loudnorm=I=-15:TP=-1.5:LRA=11[o]" if out.startswith(OUT + "/hi") else "[0:a]atrim=0:%.3f,acompressor=threshold=.1:ratio=4:attack=5:release=120:makeup=2[o]" % secs
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", d + "/a.wav", *ins, "-filter_complex", fc, "-map", "[o]", "-ar", "32000", "-ac", "2" if rate > 60 else "1", d + "/b.wav"], check=True)
        e = subprocess.run(["ffmpeg", "-hide_banner", "-i", d + "/b.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; lv = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]); want = -15 if rate > 60 else -18
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", d + "/b.wav", "-af", f"volume={want - lv:.2f}dB,alimiter=limit=.85:level=0", "-b:a", f"{rate}k", out], check=True)
if __name__ == "__main__":
    OUT = sys.argv[1]; SH = sys.argv[2:]; os.makedirs(OUT, exist_ok=True); info = {}
    for i, T in enumerate(HI):
        beat = 60 / T["bpm"]; bars = [0, 1, 0, 1, 2, 3]; hit = (5 * 4 + 2) * beat; secs = hit + 2.4
        sh = [(SH[(i + j) % (len(SH) - 2)], (4 * b + 3) * beat - .05, .75) for j, b in enumerate((1, 3))] if SH else []  # "Hey!" on the last beat of every second bar
        if SH: sh.append((SH[-1 - i % 2], hit + (.55 if i % 2 else .1), 2.0 if i % 2 else 1.1))
        render(T, arrange(T, bars, True, i), f"{OUT}/hi{i}.mp3", secs, 80, sh); info[f"hi{i}"] = [round(beat, 4), round(hit, 3), round(secs, 2)]
    for n, T in LOOP.items():
        L = len(T["m"].split()) // 8; beat = 60 / T["bpm"]; render(T, arrange(T, list(range(L)) * 2, False, 9), f"{OUT}/{n}.mp3", 2 * L * 4 * beat + .6, 56); info[n] = [round(beat, 4), round(L * 4 * beat, 4)]
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../js/hello.js"); h = open(p).read(); h = re.sub(r"/\*MUSIC\*/.*?/\*END\*/", lambda m: "/*MUSIC*/" + json.dumps(info).replace('"', "") + "/*END*/", h); open(p, "w").write(h); print(json.dumps(info))
