/* The welcome at the start of a lesson: friends run on stage to a cheerful little tune, then the host greets the child.
   Six tunes, four entrances and changing guests are used in turn, so two lessons in a row never open the same way. */
const HELLO_PICS = "balloon locomotive bus rocket wrapped-gift musical-notes party-popper".split(" ");
/* Recorded tunes (learn/tools/music.py): welcome tunes [beat, time of the last hit, length], loops [beat, length of one round]. */
const MUSIC = /*MUSIC*/{hi0: [0.4167, 9.167, 11.57], hi1: [0.3947, 8.684, 11.08], hi2: [0.4348, 9.565, 11.97], hi3: [0.4286, 9.429, 11.83], hi4: [0.4412, 9.706, 12.11], hi5: [0.3846, 8.462, 10.86], home: [0.566, 18.1132], film0: [0.4918, 15.7377], film1: [0.5172, 16.5517], film2: [0.4688, 15.0], dance: [0.4545, 14.5455], story: [0.7143, 22.8571]}/*END*/;
/** Start the next welcome tune at once, on the tap that opens a lesson, so it also covers the loading. Calling it again gives the tune that is already playing. */
const Hi = {
  now: null, n: () => (ST.hi || 0) % 6, warm() { if (A.ctx) { MU.tune("hi" + (this.n() + 1) % 6).catch(() => { }); MU.tune("hi" + this.n()).catch(() => { }); } },
  start() {
    if (this.now || !A.ctx) return this.now; const n = "hi" + this.n(), [beat, len] = MUSIC[n], me = this.now = { beat, t0: 0, left() { return this.t0 ? Math.max(0, this.t0 + len - A.ctx.currentTime) : 0; }, stop: () => { me.dead = 1; if (Hi.now === me) Hi.now = null; if (me.g) { me.g.gain.setTargetAtTime(0, A.ctx.currentTime, .1); me.s.stop(A.ctx.currentTime + .7); } } };
    me.ready = MU.tune(n).then(b => { if (me.dead) return; const s = me.s = A.ctx.createBufferSource(), g = me.g = A.ctx.createGain(); s.buffer = b; g.gain.value = 1.5; s.connect(g).connect(A.fx); s.start(); me.t0 = A.ctx.currentTime; }).catch(() => { }); return me;
  },
};
const CHUMS = ["pip", "meg", "gus", "rex", "pat", "chip"], GUESTS = ["panda", "lion", "monkey", "penguin", "elephant", "robot", "fox", "bear", "dragon", "tiger", "pig", "duck", "zebra", "hedgehog"];
const HELLO_EN = [["Hello!", "Xin chào!"], ["Hello, my friend!", "Chào bạn của tớ!"], ["Let's go!", "Đi nào!"], ["Good to see you!", "Rất vui được gặp bạn!"]];
/** o: host, bg, top (action token shown above the host), t (title), n (small line), big (first part of a lesson), say (Vietnamese lines of the host). */
async function hello(r, o) {
  const n = ST.hi = (ST.hi || 0) + 1, kids = CHUMS.filter(x => x !== o.host), f1 = kids[n % kids.length], g = GUESTS[(n * 5) % GUESTS.length], f2 = o.big ? g : kids[(n + 2) % kids.length], own = Hi.start();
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
    sc.bg(o.bg); tune = own; if (tune) await w(Promise.race([tune.ready, wait(2500)])); if (!tune?.t0) tune = null; const b = tune ? tune.beat : .42, end = performance.now() + 1800, rest = () => tune ? tune.left() : Math.max(0, end - performance.now()) / 1000;
    await come(b); await pause(b * 2); const all = x => beat(...[o.host, f1, f2].map(q => q + x));
    /* a little dance to the tune: a new move every two bars */
    for (let k = n; rest() > b * 6; k++) { [() => all("!dance"), () => all("!wave"), () => beat(f1 + "!spin", f2 + "!spin", o.host + "!happy"), () => all("!happy")][k % 4](); if (k === n) beat(o.host + "!dance", f1 + "!dance", f2 + "!dance", "balloon@12,30!fly", "balloon~2@88,34!fly"); await pause(b * (k % 4 === 2 ? 4 : 8)); }
    beat(o.host + "!dance", f1 + "!dance", f2 + "!dance");
    await pause(rest()); beat(`${o.top}!pop`, o.host + "!hop", f1 + "!hop", f2 + "!hop"); burst(r.b, o.big ? 34 : 20); if (!tune) fx("good"); await pause(o.big ? 1 : .8); $(".ht", r.b).classList.add("on");
    if (o.big) { const [en, vi] = HELLO_EN[n % HELLO_EN.length]; beat(f1 + "!wave", f2 + "!happy"); await talk(f1, `s:${f1}:${en}`, vi); }
    for (const t of o.say) { beat(o.host + "!happy"); await talk(o.host, "v:" + t, t); }
    await pause(.3);
  } catch (e) { if (e !== "skip") throw e; r.chk(); } finally { A.stop(); own?.stop(); Hi.warm(); document.body.classList.remove("greet"); if (!r.dead) r.set(""); setTimeout(() => sc.destroy(), 0); }
}
