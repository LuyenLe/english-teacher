/* The welcome at the start of a lesson: friends run on stage to a cheerful little tune, then the host greets the child.
   Six tunes, four entrances and changing guests are used in turn, so two lessons in a row never open the same way. */
const HELLO_PICS = "balloon locomotive bus rocket wrapped-gift musical-notes party-popper".split(" ");
/* One token per eighth note, four bars, middle C = 60. "." is a rest or a held note. Written for this app. */
const TUNES = [
  { bpm: 144, lead: "xylo", ch: "C F G C", m: "67 67 69 67 72 . 76 . 77 77 76 74 72 . 69 . 71 72 74 76 77 . 74 . 76 . 79 . 84 . . ." },
  { bpm: 156, lead: "toy", ch: "C Dm G C", m: "72 76 79 76 72 76 79 . 74 77 81 77 74 77 81 . 71 74 79 74 77 76 74 . 72 . 79 . 84 . . ." },
  { bpm: 136, lead: "whistle", ch: "C F G C", sw: .1, m: "72 . 72 74 . 76 . 79 . 77 . 76 . 74 72 . 74 . 74 76 . 77 . 74 76 . 79 . 84 . . ." },
  { bpm: 140, lead: "xylo", ch: "C Am F C", sw: .3, m: "76 . 79 76 72 . 74 . 76 . 79 76 72 . 69 . 77 . 81 77 74 . 72 . 74 76 79 . 84 . . ." },
  { bpm: 132, lead: "brass", ch: "C C G C", m: "67 . 67 67 72 . 72 . 72 . 72 72 76 . 76 . 79 79 77 76 74 . 71 . 72 . 76 . 84 . . ." },
  { bpm: 160, lead: "toy", ch: "C G F C", m: "79 . 76 . 72 72 76 . 74 74 71 . 67 . 71 . 69 72 77 72 81 . 77 . 79 . 83 . 84 . . ." },
];
const LEADS = {
  xylo: (f, d, o) => { tone(f, .34, { ...o, t: "sine", v: .55 }); tone(f * 4, .09, { ...o, v: .12 }); }, toy: (f, d, o) => { tone(f, d * 1.5, { ...o, t: "triangle", v: .5 }); tone(f * 2, .16, { ...o, v: .14 }); },
  whistle: (f, d, o) => { tone(f * 2, d * 1.6, { ...o, a: .03, vib: 6, dep: .012, v: .3 }); tone(f, d * 1.2, { ...o, t: "triangle", v: .3 }); }, brass: (f, d, o) => { tone(f, d * 1.5, { ...o, a: .02, t: "sawtooth", v: .13 }); tone(f, d * 1.5, { ...o, a: .02, t: "triangle", v: .4 }); },
};
/** Play tune i; short = first and last bar only. Returns its beat, its length in seconds and stop(). */
function jingle(i, short) {
  const T = TUNES[i % TUNES.length], st = 30 / T.bpm, C = { C: [48, 52, 55], G: [43, 47, 50], Am: [45, 48, 52], F: [41, 45, 48], Dm: [50, 53, 57] }, ch = T.ch.split(" "), m = T.m.split(" "), bars = short ? [0, 3] : [0, 1, 2, 3], hz = n => 440 * 2 ** ((n - 69) / 12), out = A.ctx.createGain(); out.gain.value = .95; out.connect(A.fx);
  const lead = LEADS[T.lead], at = k => .06 + st * (k + (k % 2 ? T.sw || 0 : 0));
  bars.forEach((b, j) => { const last = j === bars.length - 1, c = C[ch[b]]; for (let q = 0; q < 8; q++) {
    const k = j * 8 + q, t = at(k), n = m[b * 8 + q]; if (n !== ".") lead(hz(+n), st * (m[b * 8 + q + 1] === "." ? 1.8 : 1), { at: t, out });
    if (last && q > 4) continue; if (last && q === 4) { [60, 64, 67, 72, 76].forEach(x => tone(hz(x), 1.1, { at: t, t: "triangle", v: .2, out })); tone(hz(36), .9, { at: t, t: "triangle", v: .6, out }); tone(120, .3, { at: t, to: 40, v: .8, out }); hiss(7500, 1, { at: t, v: .3, q: .5, out }); [96, 100, 103, 108].forEach((x, y) => tone(hz(x), .5, { at: t + .07 * (y + 1), v: .1, out })); continue; }
    if (q % 4 === 0) tone(hz(c[0]), st * 1.8, { at: t, t: "triangle", v: .6, out }); if (q % 4 === 2) tone(hz(c[2] - 12), st * 1.8, { at: t, t: "triangle", v: .5, out }); if (q % 2) c.forEach(x => tone(hz(x + 12), st * .7, { at: t, t: "triangle", v: .13, out }));
    if (q % 4 === 0) tone(130, .13, { at: t, to: 45, v: .7, out }); if (q % 4 === 2) { hiss(1900, .11, { at: t, v: .34, out }); hiss(1300, .07, { at: t + .012, v: .24, out }); } hiss(7000, .035, { at: t, v: q % 2 ? .2 : .1, out });
  } });
  return { beat: st * 2, len: at(bars.length * 8 - 4), stop() { out.gain.setTargetAtTime(0, A.ctx.currentTime, .06); setTimeout(() => out.disconnect(), 500); } };
}
const CHUMS = ["pip", "meg", "gus", "rex", "pat", "chip"], GUESTS = ["panda", "lion", "monkey", "penguin", "elephant", "robot", "fox", "bear", "dragon", "tiger", "pig", "duck", "zebra", "hedgehog"];
const HELLO_EN = [["Hello!", "Xin chào!"], ["Hello, my friend!", "Chào bạn của tớ!"], ["Let's go!", "Đi nào!"], ["Good to see you!", "Rất vui được gặp bạn!"]];
/** o: host, bg, top (action token shown above the host), t (title), n (small line), big (first part of a lesson), say (Vietnamese lines of the host). */
async function hello(r, o) {
  const n = ST.hi = (ST.hi || 0) + 1, kids = CHUMS.filter(x => x !== o.host), f1 = kids[n % kids.length], g = GUESTS[(n * 5) % GUESTS.length], f2 = o.big ? g : kids[(n + 2) % kids.length], loud = ST.set.music && A.ctx, H = o.host + "^1.12";
  r.set(`<div class="hello"><div class="ht"><small>${esc(o.n)}</small><b>${esc(o.t)}</b></div><div class="scene"></div><div class="sub"></div><button class="btn hs1">Vào bài${ico("next")}</button></div>`, "wide"); r.phase(""); document.body.classList.add("greet");
  const sc = new Scene($(".scene", r.b)), sub = $(".sub", r.b), beat = (...a) => sc.beat({ a }, fx); let no, tune; const off = new Promise((_, x) => no = () => x("skip")); off.catch(() => { }); $(".hs1", r.b).onclick = () => { fx("pick"); no(); };
  const w = p => r.w(Promise.race([p, off])), pause = s => w(wait(s * 1000));
  const talk = async (who, key, t) => { sub.innerHTML = `<p class="vn solo">${esc(t).replace(/\{([^}]*)\}/g, "<b>$1</b>")}</p>`; const q = A.gap("vs"); if (q) await pause(q / 1000); sc.talk(who, 1); try { if (!await w(A.play(key))) await pause(Math.min(4, .9 + t.length * .05)); } finally { sc.talk(who, 0); } };
  const come = [
    () => beat(`${o.host}@-18>50^1.12`, `${f1}@-40>17`, `${f2}@125>83`, "~run"),
    async b => { beat(`${["locomotive", "bus", "rocket"][n % 3]}@-25>130^1.9`, n % 3 ? "~horn" : "~train"); await pause(b * 2); beat(`${o.host}@50^1.12!hop`, `${f1}@17!hop`, `${f2}@83!hop`, "~pop"); },
    async b => { beat("wrapped-gift@50^1.7!shake", `${f1}@17!wave`, `${f2}@83!wave`, "~rattle"); await pause(b * 2); beat("-wrapped-gift", `${o.host}@50^1.12!hop`, "~pop"); burst(r.b, 18); },
    async b => { beat(`${f1}@17!hop`, "~boing"); await pause(b); beat(`${f2}@83!hop`, "~boing"); await pause(b); beat(`${o.host}@50^1.12!hop`, "~boing"); },
  ][n % 4];
  try {
    sc.bg(o.bg); tune = loud ? jingle(n, !o.big) : null; const b = tune ? tune.beat : .42, end = performance.now() + (tune ? tune.len : 1.8) * 1000, rest = () => Math.max(0, end - performance.now()) / 1000;
    await come(b); if (rest() > b * 3) await pause(o.big ? b * 2 : b); beat(o.host + "!dance", f1 + "!dance", f2 + "!dance", ...(o.big ? ["balloon@12,30!fly", "balloon~2@88,34!fly"] : []));
    await pause(rest()); beat(`${o.top}!pop`, o.host + "!hop", f1 + "!hop", f2 + "!hop"); burst(r.b, o.big ? 34 : 20); if (!tune) fx("good"); await pause(o.big ? 1 : .8); $(".ht", r.b).classList.add("on");
    if (o.big) { const [en, vi] = HELLO_EN[n % HELLO_EN.length]; beat(f1 + "!wave", f2 + "!happy"); await talk(f1, `s:${f1}:${en}`, vi); }
    for (const t of o.say) { beat(o.host + "!happy"); await talk(o.host, "v:" + t, t); }
    await pause(.3);
  } catch (e) { if (e !== "skip") throw e; r.chk(); } finally { A.stop(); tune?.stop(); document.body.classList.remove("greet"); if (!r.dead) r.set(""); setTimeout(() => sc.destroy(), 0); }
}
