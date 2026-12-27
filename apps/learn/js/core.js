/* Core: saved progress, audio sprites, synthesised sound effects and music. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/* ---------- progress: this browser first, private cloud copy when the page has one ---------- */
const KEY = self.APPKEY || "et-learn-1";
const fresh = () => ({ v: 1, at: 0, l: {}, st: {}, stick: [], seen: {}, set: { music: 1, open: 0, mic: 0, big: 0 }, min: {} });
let ST = fresh();
const Store = {
  cloud: null,
  load() { try { const t = localStorage.getItem(KEY); if (t) ST = { ...fresh(), ...JSON.parse(t) }; } catch { } },
  save() { ST.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch { } clearTimeout(this.t); if (this.cloud) this.t = setTimeout(() => this.cloud.put(ST).catch(() => { }), 1500); },
  /** Join two copies without ever losing a finished session. */
  merge(o) {
    if (!o || o.v !== 1) return; const a = ST, newer = (o.at || 0) > (a.at || 0) ? o : a, out = { ...fresh(), ...newer, l: {} };
    for (const k of new Set([...Object.keys(a.l), ...Object.keys(o.l || {})])) { const x = a.l[k], y = o.l?.[k]; out.l[k] = !x ? y : !y ? x : { ...x, ...y, ...(newer === o ? y : x), s: [...new Set([...(x.s || []), ...(y.s || [])])], done: x.done && y.done ? (x.done < y.done ? x.done : y.done) : x.done || y.done }; }
    out.stick = (a.stick.length >= (o.stick || []).length ? a : o).stick; ST = out;
  },
};
/** One observation: strand (sound, dec, pse, lis, rea, wri), what, first-try result. */
function mark(k, what, ok, code) {
  const r0 = typeof CUR === "undefined" ? null : CUR, c = code || r0?.code; if (!c || r0?.quiet) return;
  const l = ST.l[c] ||= { s: [] }, m = l.m ||= {}, r = m[k] ||= [0, 0, []]; r[1]++; if (ok) r[0]++; else if (!r[2].includes(what)) r[2] = [...r[2], what].slice(-8);
  const t = ST.st[k] ||= [0, 0]; t[1]++; if (ok) t[0]++; Store.save();
}

/** A data file, fetched once; a failed try is not kept. */
const JS = {}, getJ = u => JS[u] ||= fetch(u).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).catch(e => { delete JS[u]; throw e; });

/* ---------- audio ---------- */
const A = {
  ctx: null, buf: {}, idx: {}, cur: null, vol: 1,
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    this.ctx = new (window.AudioContext || window.webkitAudioContext)(); try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { }
    const c = this.ctx, comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.connect(c.destination);
    this.voice = c.createGain(); this.voice.gain.value = 1.25; this.fx = c.createGain(); this.fx.gain.value = .5; this.mus = c.createGain(); this.mus.gain.value = 0; for (const g of [this.voice, this.fx, this.mus]) g.connect(comp); this.an = c.createAnalyser(); this.an.fftSize = 512; this.an.smoothingTimeConstant = 0; this.voice.connect(this.an); this.wave = new Float32Array(512);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n;
    document.addEventListener("visibilitychange", () => document.hidden ? c.suspend() : c.resume());
  },
  /** The guide has two voices that take turns: every other lesson uses the second one. code: the lesson on screen. */
  lesson(code, i) { this.code = code; this.two = i % 2 === 1; },
  async load(code) {
    if (code === "common" && this.two) await this.load("common2").catch(() => { });
    if (this.buf[code]) return; this.p ||= {};
    return this.p[code] ||= (async () => {
      const [i, b] = await Promise.all([getJ("data/audio.json").then(d => d[code] || Promise.reject(Error("no pack " + code))), fetch(`audio/${code}.mp3`).then(r => { if (!r.ok) throw Error("audio " + r.status); return r.arrayBuffer(); })]);
      let ctx = this.ctx; try { ctx = new OfflineAudioContext(1, 1, 24000); } catch { }
      this.buf[code] = await new Promise((ok, no) => { const p = ctx.decodeAudioData(b, ok, no); p && p.then && p.then(ok, no); }); this.idx[code] = i;
      const ks = Object.keys(this.buf).filter(k => !k.startsWith("common")); if (ks.length > 3) { delete this.buf[ks[0]]; delete this.idx[ks[0]]; }
    })().finally(() => delete this.p[code]);
  },
  find(k) { for (const c of [this.two && k[0] === "v" && "common2", this.code, ...Object.keys(this.idx).filter(c => c !== "common2")]) if (this.idx[c]?.[k]) return [this.buf[c], this.idx[c][k]]; return null; },
  has(k) { return !!this.find(k); },
  /** Milliseconds still missing to a full second of quiet after a sentence of one of these kinds ("v" guide, "s" English). */
  gap(kinds) { return this.last && kinds.includes(this.last[0]) ? Math.max(0, 1000 - (performance.now() - this.last[1])) : 0; },
  stop() { if (this.cur) { const s = this.cur; this.cur = null; try { s.src.onended = null; s.src.stop(); } catch { } s.end(); } },
  /** Loudness of the voice right now, 0 to 1, for mouths. -1 when nothing is playing. */
  level() { if (!this.an || !this.cur) return -1; const n = performance.now(); if (n - (this.lt || 0) < 12) return this.lv; this.lt = n; this.an.getFloatTimeDomainData(this.wave); let e = 0; for (const x of this.wave) e += x * x; const v = Math.min(1, Math.sqrt(e / 512) * 6.5); return this.lv = v > (this.lv || 0) ? v : (this.lv || 0) * .72 + v * .28; },
  /** Play one clip to its end. opt: rate, word(i). Resolves false when there is no real recording. */
  play(k, opt = {}) {
    this.stop(); const f = this.find(k); if (!f || !this.ctx) return Promise.resolve(false);
    const [b, [at, len, tm]] = f, s = this.ctx.createBufferSource(), r = opt.rate || 1; s.buffer = b; s.playbackRate.value = r; s.connect(this.voice); duck(1);
    return new Promise(res => {
      const c = this.ctx, t0 = c.currentTime, late = .04 + (c.outputLatency || c.baseLatency || 0), me = { src: s, end() { clearInterval(tm0); duck(0); opt.word && opt.word(-1); res(true); } }; this.cur = me;
      /* The clock of the sound itself drives the words, so a paused film pauses them too, and a word lights up when it is heard, never before. */
      let wi = -1; const done = () => { if (this.cur === me) { this.cur = null; this.last = [k[0], performance.now()]; me.end(); } }, tm0 = setInterval(() => { const t = (c.currentTime - t0 - late) * r; if (opt.word && tm) { let i = wi; while (i + 1 < tm.length && tm[i + 1] <= t) i++; if (i !== wi) opt.word(wi = i); } if (t > len + .3 + .4 * r) done(); }, 25);
      s.onended = done; s.start(0, Math.max(0, at - .02), len + .08);
    });
  },
};
let ducked = 0; function duck(on) { ducked = on; if (A.ctx) A.mus.gain.setTargetAtTime(MU.on ? (on ? MU.v * .28 : MU.v) : 0, A.ctx.currentTime, on ? .05 : .25); }

/* ---------- sound effects, all synthesised ---------- */
const tone = (f, d = .15, o = {}) => { const c = A.ctx, t = c.currentTime + (o.at || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.t || "sine"; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = f * (o.dep || .06); l.connect(lg).connect(s.frequency); l.start(t); l.stop(t + d); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .5, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(g).connect(o.out || A.fx); s.start(t); s.stop(t + d + .02); };
const hiss = (f, d = .2, o = {}) => { const c = A.ctx, t = c.currentTime + (o.at || 0), s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = A.noise; s.loop = true; b.type = o.t || "bandpass"; b.Q.value = o.q || 1; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v || .5, t + (o.a || .005)); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(o.out || A.fx); s.start(t, Math.random()); s.stop(t + d + .02); };
const seq = (n, gap, f) => { for (let i = 0; i < n; i++) f(i, i * gap); };
const FX = {
  tap: () => { tone(620, .07, { to: 380, t: "triangle" }); }, card: () => tone(880, .08, { v: .3, t: "triangle" }), pick: () => { tone(520, .08, { t: "triangle" }); tone(780, .1, { at: .05, t: "triangle" }); },
  ding: () => { tone(1320, .5, { v: .4 }); tone(1980, .7, { at: .09, v: .35 }); }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, { at: i * .07, t: "triangle", v: .45 })),
  cheer: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .5, { at: i * .08, t: "triangle", v: .4 })); seq(16, .07, (i, a) => hiss(1800 + Math.random() * 1500, .05, { at: .2 + a, v: .35 })); hiss(900, 1.3, { v: .18, a: .3, q: .7, to: 1500 }); },
  boing: () => tone(180, .55, { to: 420, vib: 18, dep: .25, v: .5 }), pop: () => tone(380, .11, { to: 1100, v: .6 }), whoosh: () => hiss(400, .55, { to: 3200, a: .2, v: .6, q: 1.5 }),
  crash: () => { hiss(1400, .8, { t: "lowpass", to: 200, v: .9 }); seq(5, .07, (i, a) => tone(300 + Math.random() * 900, .15, { at: a, t: "square", v: .12 })); }, splash: () => { hiss(900, .7, { to: 2800, v: .7, q: .6 }); seq(4, .09, (i, a) => tone(500 + i * 160, .1, { at: .2 + a, to: 900 + i * 200, v: .25 })); },
  drip: () => seq(3, .35, (i, a) => tone(900, .1, { at: a, to: 1700, v: .4 })), rain: () => hiss(3500, 2, { v: .25, a: .3, q: .4 }), honk: () => seq(2, .28, (i, a) => { tone(392, .2, { at: a, t: "sawtooth", v: .22 }); tone(494, .2, { at: a, t: "sawtooth", v: .2 }); }),
  bark: () => seq(2, .26, (i, a) => { tone(420, .13, { at: a, to: 180, t: "sawtooth", v: .4 }); hiss(800, .1, { at: a, v: .3 }); }), meow: () => { tone(520, .28, { to: 880, t: "triangle", a: .05 }); tone(880, .4, { at: .26, to: 440, t: "triangle" }); }, ribbit: () => seq(2, .3, (i, a) => tone(150, .22, { at: a, to: 230, vib: 38, dep: .5, t: "sawtooth", v: .35 })),
  cluck: () => seq(4, .15, (i, a) => tone(i === 3 ? 900 : 600, .09, { at: a, to: i === 3 ? 1300 : 420, t: "square", v: .14 })), moo: () => { tone(150, 1.1, { to: 118, t: "sawtooth", a: .15, vib: 5, dep: .03, v: .35 }); }, quack: () => seq(3, .2, (i, a) => tone(330, .14, { at: a, to: 230, t: "sawtooth", vib: 60, dep: .3, v: .3 })),
  chirp: () => seq(5, .11, (i, a) => tone(2200 + (i % 2) * 500, .08, { at: a, to: 3200, v: .25 })), buzz: () => tone(190, 1, { t: "sawtooth", vib: 26, dep: .12, a: .1, v: .2 }), bell: () => { [880, 1760, 2640].forEach((f, i) => tone(f, 1.2 - i * .3, { v: .35 / (i + 1) })); }, roar: () => { tone(110, 1, { to: 70, t: "sawtooth", vib: 28, dep: .3, a: .08, v: .5 }); hiss(300, .9, { v: .4, a: .1 }); },
  oink: () => seq(2, .3, (i, a) => { tone(230, .2, { at: a, to: 330, t: "sawtooth", vib: 45, dep: .3, v: .3 }); }), music: () => [659, 784, 1047, 784, 988, 1175].forEach((f, i) => tone(f, .3, { at: i * .13, t: "triangle", v: .35 })), drum: () => seq(6, .13, (i, a) => { tone(i % 3 ? 180 : 110, .16, { at: a, to: 60, v: .7 }); hiss(1800, .05, { at: a, v: .2 }); }),
  snore: () => { hiss(260, .9, { a: .4, v: .5, q: 3 }); hiss(900, .7, { at: 1, a: .2, v: .16, q: 4 }); }, yawn: () => tone(330, 1, { to: 190, a: .3, t: "triangle", vib: 5, dep: .03, v: .35 }), magic: () => seq(9, .06, (i, a) => tone([784, 988, 1175, 1568, 1976, 2349, 1976, 2637, 3136][i], .35, { at: a, v: .22 })),
  crunch: () => seq(4, .14, (i, a) => hiss(1500 + i * 200, .09, { at: a, v: .7, q: 1.4 })), yum: () => { tone(330, .25, { to: 440, t: "triangle" }); tone(440, .4, { at: .25, to: 300, t: "triangle" }); }, stomp: () => seq(3, .3, (i, a) => { tone(90, .22, { at: a, to: 40, v: .9 }); hiss(200, .12, { at: a, t: "lowpass", v: .5 }); }),
  rattle: () => seq(10, .06, (i, a) => hiss(2600, .04, { at: a, v: .4, q: 3 })), hmm: () => { tone(230, .22, { to: 250, t: "triangle", v: .4 }); tone(210, .35, { at: .26, to: 180, t: "triangle", v: .4 }); }, wrong: () => { tone(330, .18, { t: "triangle", v: .35 }); tone(262, .28, { at: .16, t: "triangle", v: .35 }); },
  clock: () => seq(6, .28, (i, a) => tone(i % 2 ? 1100 : 1500, .03, { at: a, t: "square", v: .2 })), train: () => { seq(8, .16, (i, a) => hiss(700, .09, { at: a, v: i % 2 ? .25 : .5 })); tone(622, .5, { at: .3, t: "triangle", v: .25 }); tone(740, .5, { at: .3, t: "triangle", v: .25 }); }, horn: () => { tone(196, .8, { t: "sawtooth", v: .25, a: .04 }); tone(294, .8, { t: "sawtooth", v: .2, a: .04 }); },
  boom: () => { tone(120, .8, { to: 32, v: 1 }); hiss(500, .8, { t: "lowpass", to: 80, v: .8 }); }, snap: () => hiss(2400, .06, { v: .9 }), camera: () => { hiss(3000, .04, { v: .6 }); hiss(1800, .07, { at: .1, v: .6 }); }, ring: () => seq(8, .06, (i, a) => tone(i % 2 ? 1320 : 1100, .06, { at: a, v: .35 })), knock: () => seq(3, .2, (i, a) => tone(200, .08, { at: a, to: 110, t: "square", v: .4 })),
  lick: () => tone(300, .25, { to: 900, vib: 30, dep: .2, v: .3 }), sniff: () => seq(2, .25, (i, a) => hiss(2200, .16, { at: a, a: .1, v: .4 })), cough: () => seq(2, .3, (i, a) => hiss(700, .14, { at: a, v: .7, q: .8 })), cry: () => seq(3, .4, (i, a) => tone(640, .35, { at: a, to: 380, vib: 9, dep: .06, t: "triangle", v: .35 })), kiss: () => { hiss(3000, .06, { v: .4 }); tone(900, .1, { at: .05, to: 1800, v: .35 }); },
  run: () => seq(8, .11, (i, a) => tone(i % 2 ? 240 : 200, .05, { at: a, to: 120, t: "triangle", v: .45 })), dig: () => seq(3, .3, (i, a) => hiss(600, .2, { at: a, to: 1600, v: .5 })), plop: () => tone(300, .18, { to: 90, v: .7 }), beep: () => seq(3, .16, (i, a) => tone([988, 1319, 1175][i], .1, { at: a, t: "square", v: .13 })), pen: () => hiss(3800, .12, { v: .1, a: .04 }), star: () => { tone(1568, .4, { v: .3 }); tone(2093, .5, { at: .08, v: .3 }); },
};
const fx = n => { try { A.ctx && !A.mute && (FX[n] || FX.tap)(); } catch { } };

/* ---------- music: small tunes made from a seed, so every film has its own ---------- */
const MU = {
  on: false, v: .5,
  styles: { home: { bpm: 104, ch: ["C", "G", "Am", "F"], sw: .1 }, film: { bpm: 122, ch: ["C", "F", "G", "C"], sw: .14 }, dance: { bpm: 132, ch: ["C", "Am", "F", "G"], sw: 0 }, story: { bpm: 88, ch: ["F", "C", "Dm", "G"], sw: .1 } },
  play(style, seed = 1) {
    if (!A.ctx || !ST.set.music) return; const id = style + seed; if (this.style === id && this.on) return; this.stop(); this.on = true; this.style = id; this.v = style === "story" ? .26 : style === "home" ? .34 : .4;
    const f = typeof MUSIC === "undefined" ? 0 : MUSIC[style] ? style : MUSIC[style + seed % 3] ? style + seed % 3 : 0; if (f) { this.v = { home: .62, story: .5, dance: .7 }[style] || .55; this.tune(f).then(b => { if (this.style !== id) return; const s = A.ctx.createBufferSource(), g = A.ctx.createGain(), L = MUSIC[f][1]; s.buffer = b; s.loop = true; s.loopStart = L / 2; s.loopEnd = L * 1.5; s.connect(g).connect(A.mus); s.start(); this.src = [s, g]; A.mus.gain.setTargetAtTime(ducked ? this.v * .28 : this.v, A.ctx.currentTime, .2); }).catch(() => { }); return; }
    const C = { C: [48, 52, 55], G: [43, 47, 50], Am: [45, 48, 52], F: [41, 45, 48], Dm: [50, 53, 57] }, s = this.styles[style] || this.styles.home; let r = seed * 9301 + 49297; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const key = [0, 2, 5, -2, 3][seed % 5], ch = seed % 3 === 1 ? ["C", "Am", "Dm", "G"] : seed % 3 === 2 ? ["F", "G", "C", "Am"] : s.ch, pen = [60, 62, 64, 67, 69, 72, 74, 76];
    const phrase = () => { let p = 2 + (rnd() * 4 | 0); return Array.from({ length: 16 }, (_, i) => { if (i % 2 && rnd() < .55) return null; if (rnd() < .12) return null; p = Math.max(0, Math.min(7, p + Math.round((rnd() - .5) * 4))); return pen[p]; }); };
    const A1 = phrase(), B1 = phrase(), mel = [...A1, ...A1.slice(0, 12), 72, null, 72, null, ...B1, ...A1.slice(0, 12), 72, null, null, null], hz = m => 440 * 2 ** ((m + key - 69) / 12), o = A.mus; let i = 0, t = A.ctx.currentTime + .1; const st = 60 / s.bpm / 2;
    A.mus.gain.setTargetAtTime(ducked ? this.v * .28 : this.v, A.ctx.currentTime, .3);
    const tick = () => {
      while (t < A.ctx.currentTime + .35) {
        const at = Math.max(0, t - A.ctx.currentTime + (i % 2 ? st * s.sw : 0)), c = C[ch[(i >> 3) % 4]], q = i % 8, m = mel[i % 64];
        if (q % 4 === 0) tone(hz(c[q ? 2 : 0] - 12 + 12 * (c[0] < 45)), st * 2.4, { at, t: "triangle", v: .5, out: o }); if (q % 2 === 1 || style === "dance") c.forEach(n => tone(hz(n + 12), st * .8, { at, t: "triangle", v: .09, out: o }));
        if (m && !(style === "story" && i % 4 === 1)) { tone(hz(m), st * 1.9, { at, t: "sine", v: .3, out: o }); tone(hz(m + 12), st * .9, { at, t: "sine", v: .09, out: o }); }
        if (style !== "story") { if (q % 2) hiss(6500, .04, { at, v: .08, out: o }); if (style !== "home" && q % 4 === 2) hiss(1900, .1, { at, v: .13, out: o }); if (style !== "home" && q % 4 === 0) tone(110, .12, { at, to: 45, v: .4, out: o }); }
        t += st; i++;
      }
    };
    tick(); this.t = setInterval(() => { if (A.ctx.state !== "running") { t = Math.max(t, A.ctx.currentTime + .05); return; } if (t < A.ctx.currentTime) t = A.ctx.currentTime + .05; tick(); }, 110);
  },
  /** A recorded tune (js/hello.js lists them), fetched and decoded once. */
  T: {}, tune(n) { return this.T[n] ||= fetch(`audio/music/${n}.mp3`).then(r => { if (!r.ok) throw Error("music " + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { const p = A.ctx.decodeAudioData(b, x => { this.D[n] = x; ok(x); }, no); p?.catch?.(no); })).catch(e => { delete this.T[n]; throw e; }); }, D: {},
  stop() { clearInterval(this.t); this.on = false; this.style = ""; if (this.src) { const [s, g] = this.src; this.src = null; g.gain.setTargetAtTime(0, A.ctx.currentTime, .12); s.stop(A.ctx.currentTime + .7); } if (A.ctx) A.mus.gain.setTargetAtTime(0, A.ctx.currentTime, .12); },
};
