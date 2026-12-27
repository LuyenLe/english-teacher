/* Every activity follows one order: the app shows how (Xem mẫu), the child does the same one with help (Làm cùng), then new ones alone (Con làm). */
const STOP = { stop: 1 }, REDO = { redo: 1 };
const h = s => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const ICO = { eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', two: '<circle cx="8" cy="8" r="3.500"/><circle cx="17" cy="9" r="2.800"/><path d="M2 20c0-4 3-6 6-6s6 2 6 6M15 14c4-.500 7 2 7 5"/>', star: '<path d="m12 3 2.800 5.900 6.400.800-4.700 4.400 1.200 6.400L12 17.400 6.300 20.500l1.200-6.400L2.800 9.700l6.400-.800z"/>', spk: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>', next: '<path d="M5 12h13M13 6l6 6-6 6"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', play: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14"/>', redo: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ok: '<path d="m5 13 4.500 4.500L19 7"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', pen: '<path d="m4 20 1-5L16 4l4 4L9 19z"/>', back: '<path d="M19 12H6M11 6l-6 6 6 6"/>', eq: '<path d="M6 9h12M6 15h12"/>', ne: '<path d="M6 9h12M6 15h12M15 5 9 19"/>' };
const ico = n => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;
const NAMESET = new Set(["pip", "tim", "sue", "joe", "pete", "eve", "meg", "rex"]);
const show = w => NAMESET.has(w) ? w[0].toUpperCase() + w.slice(1) : w;
const W = w => DB.w[w] || DB.w[w.toLowerCase()] || {};
/** Printed parts of a word: [text, phoneme]. A split vowel prints its first letter; the silent e is shown paler. */
const parts = (w, sg) => { const t = show(w); let i = 0; const s = sg || W(w).s; if (!s) return [[t, ""]]; return s.map(([g, p]) => { const n = g.includes("_") ? g.split("_")[0].length : g.length, x = t.substr(i, n); i += n; return [x, p, g]; }); };
const icn = w => W(w).i || "";
const words = (t, c = "") => t.split(/\s+/).map(x => `<span class="wd ${c}">${esc(x)}</span>`).join(" ");

/** Next line of a pool (praise, "try again", end of a part). Every line is used once before any comes back, also across visits. */
function line(k) {
  const L = DB.pr?.[k]; if (!L) return ""; const Z = ST.pz ||= {}; let z = Z[k]; if (!z?.length || z.some(i => i >= L.length)) { const last = Z["_" + k]; z = shuffle([...L.keys()]); if (z.at(-1) === last) z.unshift(z.pop()); }
  const i = z.pop(); Z[k] = z; Z["_" + k] = i; return L[i];
}
/** Which praise fits which activity. "did": the app cannot hear whether it was read right, so it only thanks for the work. */
const KIND = Object.fromEntries(Object.entries({
  listen: "gpc find name snd clap same robot hear last beat rhyme first ear gap detail", read: "blend syl swap magic", trace: "trace", spell: "spell sylspell pick join dict", think: "mean quiz ask cloze order fixit seq track", new: "test",
  did: "say sent phrase read story fam heart plan compose words qa chunks link shadow drill mix free lines", build: "frame grow theater", talk: "talk role", recall: "recall recall2",
}).flatMap(([k, v]) => v.split(" ").map(a => [a, k])));

class Run {
  constructor(board, host, code) { this.b = board; this.host = host; this.code = code; this.dead = false; this.sig = null; this.arm(); }
  arm() { this.redoP = new Promise((_, no) => this.redo = () => { A.stop(); no(REDO); }); this.redoP.catch(() => { }); }
  chk() { if (this.dead) throw STOP; }
  kill() { this.dead = true; A.stop(); this.redo(); }
  async w(p) { const r = await Promise.race([p, this.redoP]); this.chk(); return r; }
  wait(ms) { return this.w(wait(ms)); }
  set(html, cls = "") { this.b.className = "board " + cls; this.b.innerHTML = html; this.b.scrollTop = 0; return this.b; }
  /* guide character: caption + voice */
  cap(t) { $("#cap").innerHTML = t ? esc(t).replace(/\{([^}]*)\}/g, "<b>$1</b>") : ""; $("#guide").classList.toggle("has", !!t); }
  async vi(t) { if (!t) return; this.cap(t); this.host.classList.add("talk"); const ok = await this.w(A.play("v:" + t)).finally(() => this.host.classList.remove("talk")); if (!ok) await this.wait(Math.min(4500, 900 + t.length * 55)); }
  P(k) { if (k === "near" || k === "again") this.slip = 1; return this.vi(line(k) || DB.P[k]); }
  /* English: phoneme, word, sentence. A missing clip is never faked: the adult is asked to read it. */
  async ph(p) { if (!p) return; if (!await this.w(A.play("p:" + p))) await this.wait(250); }
  async word(w, o) { const k = ["w:" + w, "w:" + w.toLowerCase(), "s::" + w].find(k => A.has(k)); if (k) return this.w(A.play(k, o)); return this.adult(show(w)); }
  async sen(t, el, who = "", o = {}) {
    const ws = el ? $$(".wd", el) : [], k = [`s:${who}:${t}`, `s::${t}`].find(k => A.has(k)); if (!k) return this.adult(t);
    await this.w(A.play(k, { ...o, word: i => ws.forEach((x, j) => x.classList.toggle("on", i === j)) })); ws.forEach(x => x.classList.remove("on"));
  }
  async adult(t) { const e = h(`<div class="adult"><p>Từ này chưa có tiếng. Nhờ bố mẹ đọc cho con:</p><b>${esc(t)}</b><button class="btn">Đã đọc</button></div>`); this.b.append(e); await this.w(new Promise(r => $("button", e).onclick = r)); e.remove(); }
  phase(n) { const p = $("#phase"); const o = { demo: ["eye", "Xem mẫu"], tog: ["two", "Làm cùng"], you: ["star", self.YOU || "Con làm"] }[n]; p.innerHTML = o ? ico(o[0]) + o[1] : ""; p.className = n || ""; this.ph0 = n; this.b.classList.toggle("lock", n === "demo"); $("#model").hidden = n === "demo" || !n; }
  async hand(el, tap = true) {
    this.chk(); if (!el) return; const H = $("#hand"), r = el.getBoundingClientRect(); H.classList.add("on"); H.style.transform = `translate(${r.left + r.width * .55}px,${r.top + r.height * .6}px)`; await this.wait(620); if (tap) { H.classList.add("tap"); fx("tap"); await this.wait(170); H.classList.remove("tap"); }
  }
  unhand() { $("#hand").classList.remove("on"); }
  /** Wait for a tap on one of the elements. */
  tap(els) { return this.w(new Promise(r => els.forEach(e => e.onclick = () => { fx("tap"); r(e); }))).finally(() => els.forEach(e => e.onclick = null)); }
  async next(label = "Tiếp", cls = "") { const e = h(`<button class="btn go ${cls}">${label}${ico("next")}</button>`); let f = $(".foot", this.b); if (!f) { f = h(`<div class="foot"></div>`); this.b.append(f); } f.append(e); try { await this.tap([e]); } finally { e.remove(); } }
  /** Praise fits what just happened: a mistake put right, a finished part, or the kind of task. */
  async yay(big) {
    const k = big ? "big" : this.slip ? "try" : Math.random() < .55 && DB.pr?.[KIND[this.act]] ? KIND[this.act] : KIND[this.act] === "did" ? "did" : "any", t = line(k) || line("any") || DB.P.y1, say = big || this.slip || Math.random() < .45; this.slip = 0;
    fx(big ? "cheer" : "good"); this.mood("happy"); burst(this.b, big ? 26 : 12); this.cap(t); if (say) { this.host.classList.add("talk"); await this.w(A.play("v:" + t)).finally(() => this.host.classList.remove("talk")); } else await this.wait(650);
  }
  mood(m) { const c = this.host.classList; c.remove("happy", "sad", "shock"); void this.host.offsetWidth; c.add(m); clearTimeout(this.mt); this.mt = setTimeout(() => c.remove(m), 1800); }
  /** Tap the right option. Returns true when the first tap was right. */
  async choose(els, right, o = {}) {
    let miss = 0; const R = e => typeof right === "function" ? right(e) : e === right; els.forEach(e => e.classList.remove("no", "yes", "glow")); if (o.glow) els.filter(R).forEach(e => e.classList.add("glow"));
    for (;;) {
      const live = els.filter(e => !e.classList.contains("no")), e = await this.tap(live);
      if (R(e)) { e.classList.remove("glow"); e.classList.add("yes"); return !miss; }
      miss++; e.classList.add("no"); fx("wrong"); this.mood("shock"); if (miss === 1) await this.P(miss === 1 && els.length > 2 ? "near" : "again"); else els.filter(R).forEach(x => x.classList.add("glow")); if (o.again) await o.again();
    }
  }
  /** First item: shown, then done together. The rest: alone. */
  async rounds(kind, items, demo, you, o = {}) {
    let need = !o.skip, i = 0;
    for (const it of items) {
      this.slip = 0;
      for (let again = false; ; again = true) {
        try {
          if (need || again) { this.phase("demo"); if (!again && kind) await this.P(kind); else await this.P("look"); await demo(it, i); this.unhand(); await this.wait(350); }
          const help = need || again; this.phase(help ? "tog" : "you"); if (help) await this.P(o.tog || "tog"); else if (need === false && i === 1) await this.P("you"); need = false; this.helped = help;
          await you(it, i, help); break;
        } catch (e) { this.unhand(); if (e !== REDO || this.dead) throw this.dead ? STOP : e; this.arm(); }
      }
      i++; dot(i / items.length);
    }
    this.phase("");
  }
  /** One scene without rounds, still repeatable with "Xem mẫu". */
  async once(kind, demo, you) { return this.rounds(kind, [0], demo, you, { tog: "you" }); }
}
const dot = x => { const b = $("#bar i.now"); b && b.style.setProperty("--p", x); };
function burst(at, n = 14) { const r = at.getBoundingClientRect(), box = h(`<div class="burst" style="left:${r.left + r.width / 2}px;top:${r.top + Math.min(r.height, innerHeight) * .42}px">${Array.from({ length: n }, (_, i) => `<i style="--a:${360 / n * i + Math.random() * 20}deg;--d:${70 + Math.random() * 150}px;--c:${HUES[i % 8]};--r:${Math.random() * 360}deg"></i>`).join("")}</div>`); document.body.append(box); setTimeout(() => box.remove(), 1300); }

/* ---------- shared pieces ---------- */
const spk = (l = "Nghe lại") => `<button class="spk" aria-label="${l}">${ico("spk")}</button>`;
const bub = (t, i = 0, c = "") => `<button class="bub ${c}" style="--c:${hue(t)};--i:${i}" data-t="${esc(t)}"><span>${esc(t.replace("_e", "‑e"))}</span></button>`;
const card = (w, o = {}) => `<button class="card" data-w="${esc(w)}">${o.pic !== 0 && icn(w) ? pic(icn(w)) : ""}${o.txt ? `<span class="ct">${esc(show(w))}</span>` : ""}</button>`;
const fitv = a => `--f:calc(min(88vw,760px)/${(a.join("").length * .58 + a.length * .62).toFixed(2)})`;
const tileRow = (w, sg) => `<div class="tiles" style="${fitv(parts(w, sg).map(x => x[0]))}">${parts(w, sg).map(([t, p, g], i) => `<button class="tile${p ? "" : " sil"}" data-p="${p}" style="--c:${p ? hue(g || t) : "#9a94a8"};--i:${i}">${esc(t)}</button>`).join("")}</div>`;
const pickN = (pool, n, not = []) => { const o = []; for (const x of shuffle(pool)) if (o.length < n && !o.includes(x) && !not.includes(x)) o.push(x); return o; };
/** Pull the car along the word; letters light up as it passes. */
function slider(r, onDone, onAt) {
  const e = h(`<div class="slide"><i class="rail"></i><button class="car" aria-label="Vuốt để đọc liền">${pic("automobile")}</button><i class="flagx">${pic("chequered-flag")}</i></div>`), car = $(".car", e); let v = 0, on = false, x0 = 0, done = false;
  const put = n => { v = Math.max(0, Math.min(1, n)); e.style.setProperty("--v", v); onAt && onAt(v); }, W0 = () => e.clientWidth - car.offsetWidth - 34;
  const end = () => { if (!done && v > .86) { done = true; put(1); onDone(); } };
  car.onpointerdown = ev => { on = true; x0 = ev.clientX - v * W0(); try { car.setPointerCapture(ev.pointerId); } catch { } }; car.onpointermove = ev => { if (on && !done) { put((ev.clientX - x0) / W0()); if (v > .97) { on = false; end(); } } }; car.onpointerup = car.onpointercancel = () => { on = false; if (v < .05 && !done) e.auto().then(end); else if (!done) v > .86 ? end() : put(0); };
  car.onkeydown = ev => { if (ev.key === "Enter" || ev.key === " " || ev.key === "ArrowRight") { ev.preventDefault(); e.auto().then(end); } };
  e.auto = async (ms = 1100) => { const t0 = performance.now(); fx("whoosh"); for (;;) { const p = (performance.now() - t0) / ms; put(p); if (p >= 1 || r.dead) return; await new Promise(q => requestAnimationFrame(q)); } };
  e.reset = () => { done = false; put(0); }; return e;
}
const lit = (tiles, v) => { const n = tiles.length; tiles.forEach((t, i) => t.classList.toggle("on", v > 0 && v < 1 && v * n >= i && v * n < i + 1.15)); };
const meanBox = w => { const x = W(w); return x.m || x.i ? `<div class="mean">${x.i ? pic(x.i) : ""}<span>${esc(x.m || "")}</span></div>` : `<div class="mean"></div>`; };
const decoyWords = (r, w, n) => { const L = DB.les.findIndex(l => l.id === r.code), pool = [...(r.L?.w || []), ...Object.keys(DB.w).filter(x => A.has("w:" + x))].filter(x => x !== w && !/[ ']/.test(x)); const near = x => { const a = parts(x), b = parts(w); return (a.length === b.length ? 2 : 0) + a.filter((y, i) => b[i] && y[0] === b[i][0]).length + (x.length === w.length ? .5 : 0) + Math.random(); }; return [...new Set(pool)].sort((a, b) => near(b) - near(a)).slice(0, n); };

/* ---------- activities ---------- */
const ACT = {
  async name(r, a) {
    await r.once("name", async () => {
      for (const x of a.it) { r.set(`<div class="show"><div class="ac kL dance big1">${buddy(x.l)}</div><div class="popin">${pic(x.i)}</div></div>`); fx("pop"); await r.wait(500); await r.w(A.play("n:" + x.l.toLowerCase())); await r.wait(350); await r.w(A.play("n:" + x.l.toLowerCase())); fx("ding"); await r.word(x.w); await r.wait(450); }
    }, async () => {
      r.set(`<div class="grid g3">${a.it.map((x, i) => `<button class="card lt" style="--i:${i}">${buddy(x.l)}${pic(x.i)}</button>`).join("")}</div>`); const c = $$(".card", r.b); await r.P("namey"); const left = new Set(c);
      while (left.size) { const e = await r.tap(c), x = a.it[c.indexOf(e)]; e.classList.add("ac", "hop"); await r.w(A.play("n:" + x.l.toLowerCase())); await r.word(x.w); e.classList.remove("hop"); e.classList.add("yes"); left.delete(e); }
      await r.yay(1);
    });
  },
  find: (r, a) => bubbles(r, "find", shuffle(a.ls).slice(0, 7), t => "n:" + t.toLowerCase(), t => { const up = t === t.toUpperCase(), al = [..."abcdefghijklmnopqrstuvwxyz"].map(x => up ? x.toUpperCase() : x); return [...a.ls, ...al]; }),
  gpc(r, a) { const g = a.g, it = g.length > 1 ? shuffle([...g, ...g]).slice(0, 5) : [g[0], g[0], g[0]], m = Object.fromEntries([...g, ...a.x].map(x => [x[0], x[1]])); return bubbles(r, "gpc", it.map(x => x[0]), t => "p:" + m[t], () => [...g, ...a.x].map(x => x[0]), t => g.length > 1 ? [...g, ...a.x].filter(x => x[1] === m[t]).map(x => x[0]) : [t]); },
  async snd(r, a) {
    const T = a.g.replace("_e", "‑e"), wd = w => `<button class="wbtn" data-w="${esc(w)}">${parts(w).map(([t, p, g]) => `<span class="${g === a.g || (a.g === "nk" && "nk".includes(t)) ? "hl" : ""}">${esc(t)}</span>`).join("")}</button>`;
    const face = () => { r.set(`<div class="show"><button class="ac kL big1" id="bud">${buddy(a.g)}</button><div class="popin" id="pc">${pic(a.i)}</div></div><div class="exs">${a.ex.map(wd).join("")}</div>`); return $("#bud", r.b); };
    await r.once("snd", async () => {
      let e = face(); fx("magic"); await r.wait(400); for (let i = 0; i < 2; i++) { e.classList.add("dance"); await r.ph(a.p); await r.wait(420); } e.classList.remove("dance"); if (A.has("w:" + a.w)) { $("#pc").classList.add("ac", "happy", "kE"); await r.word(a.w); await r.wait(250); }
      if (a.tip) { await r.P("sndm"); await r.vi(a.tip); } r.host.classList.add("talk"); await r.ph(a.p); r.host.classList.remove("talk"); await r.wait(300);
    }, async () => {
      const e = $("#bud", r.b) || face(); r.phase("tog"); await r.P("sndt"); for (let i = 0; i < 2; i++) { e.classList.add("pulse"); await r.ph(a.p); await r.wait(850); e.classList.remove("pulse"); await r.wait(120); }
      r.phase("you"); await r.P("sndy"); const ex = $$(".wbtn", r.b); let t = await r.tap([e, ...ex]); const go = h(`<button class="btn go">Tiếp${ico("next")}</button>`); r.b.append(h(`<div class="foot"></div>`)); $(".foot", r.b).append(go);
      while (t !== go) { if (t === e) { e.classList.add("hop"); await r.ph(a.p); e.classList.remove("hop"); } else await r.word(t.dataset.w); t = await r.tap([e, ...ex, go]); }
    });
  },
  async trace(r, a) {
    let first = !(ST.seen.trace > 1);
    for (const t of a.ls) for (const ch of t.replace("_", "")) if (STROKE[ch]) {
      await r.once("trace", async () => { const p = pad(r, ch); await r.w(A.play("n:" + ch.toLowerCase())); await p.demo(); await r.wait(300); }, async (_, __, help) => { let p = pad(r, ch); await p.child(); fx("ding"); await r.wait(250); if (first) { await r.P("trace2"); } p = pad(r, ch, true); await p.child(); await r.yay(); }); first = false;
    }
  },
  async match(r, a) {
    const set = pickN(a.ls.filter(x => x.toUpperCase() !== x.toLowerCase()), 5), draw = () => { r.set(`<div class="two"><div>${shuffle(set).map(t => bub(t.toUpperCase(), 0, "sq")).join("")}</div><div>${shuffle(set).map(t => bub(t.toLowerCase(), 0, "sq")).join("")}</div></div>`); return [$$(".two>div:first-child .bub", r.b), $$(".two>div:last-child .bub", r.b)]; };
    let U, L; const low = u => L.find(x => x.dataset.t === u.dataset.t.toLowerCase());
    await r.once("match", async () => { [U, L] = draw(); await r.hand(U[0]); await r.w(A.play("n:" + U[0].dataset.t.toLowerCase())); await r.hand(low(U[0])); U[0].classList.add("yes"); low(U[0]).classList.add("yes"); fx("good"); await r.wait(700); }, async () => {
      [U, L] = draw(); let left = [...U]; while (left.length) { const u = await r.tap(left); U.forEach(x => x.classList.remove("sel")); u.classList.add("sel"); await r.w(A.play("n:" + u.dataset.t.toLowerCase())); const ok = await r.choose(L.filter(x => !x.classList.contains("yes")), low(u)); mark("snd", u.dataset.t, ok); u.classList.remove("sel"); u.classList.add("yes"); fx("good"); left = left.filter(x => x !== u); } await r.yay(1);
    });
  },
  async abc(r) {
    const al = [..."abcdefghijklmnopqrstuvwxyz"], draw = () => { r.set(`<div class="abc">${al.map(t => bub(t, 0, "sm")).join("")}</div>`); return $$(".bub", r.b); };
    await r.once("abc", async () => { const e = draw(); MU.play("home", 3); for (let i = 0; i < 26; i++) { e[i].classList.add("on"); await r.w(A.play("n:" + al[i], { rate: 1.12 })); e[i].classList.remove("on"); } MU.stop(); }, async () => { const e = draw(); let i = 0; await r.vi(DB.P.tap); while (i < 26) { const t = await r.tap([e[i]].concat(e.filter((_, j) => j > i && j < i + 4))); if (t === e[i]) { t.classList.add("yes"); await r.w(A.play("n:" + al[i], { rate: 1.3 })); i++; } else { fx("wrong"); e[i].classList.add("glow"); } } await r.yay(1); });
  },
  async t(r, a) {
    r.phase("demo"); let i = 0; const D = x => { const tk = x.s.split(/(#[a-z0-9-]+)/).filter(q => q.trim()), n = x.s.replace(/#[a-z0-9-]+/g, "").trim(); r.set(`<div class="slideT ${n.length > 60 ? "xl" : n.length > 22 ? "lg" : ""}">${tk.map(q => q[0] === "#" ? pic(q.slice(1), "bob") : `<span>${esc(q.trim())}</span>`).join("")}</div>`); fx("card"); };
    for (; ;) { try { for (i = 0; i < a.sl.length; i++) { D(a.sl[i]); await r.wait(350); if (a.sl[i].v) await r.vi(a.sl[i].v); await r.wait(550); dot((i + 1) / a.sl.length); } r.phase("you"); await r.next(); break; } catch (e) { if (e !== REDO || r.dead) throw e; r.arm(); r.phase("demo"); } }
  },
  async quiz(r, a) {
    const dem = a.ask ? !(ST.seen.ask > 1) : !(ST.seen.quiz > 2), k = a.ask ? "ask" : "quiz";
    const draw = it => { const im = it.o.every(o => o.i.length && !o.t); r.set(`<div class="q ${it.e ? "en" : ""}">${spk()}<p>${it.e ? words(it.q) : esc(it.q)}</p></div><div class="opts ${im ? "im" : ""}">${shuffle(it.o).map((o, i) => `<button class="opt" data-ok="${o.ok ? 1 : ""}" data-v="${o.v}" data-t="${esc(o.t)}" style="--i:${i}">${o.i.map(n => pic(n)).join("")}${o.t ? `<span>${esc(o.t)}</span>` : ""}</button>`).join("")}</div>`); return $$(".opt", r.b); };
    const ask = async it => { if (it.e) { r.cap(""); await r.sen(it.q.replace("___", "blank"), $(".q", r.b)); } else await r.vi(it.q); }, readO = async e => { for (const x of e) if (x.dataset.v === "1" && x.dataset.t) { x.classList.add("on"); await r.w(A.play("v:" + x.dataset.t)); x.classList.remove("on"); await r.wait(120); } };
    const say = async e => { if (e.dataset.t && e.dataset.v !== "1" && A.has("s::" + e.dataset.t)) await r.sen(e.dataset.t); };
    const relisten = (it, e) => { $(".spk", r.b).onclick = async () => { if (A.cur) return; try { await ask(it); await readO(e); } catch { } }; };
    if (a.ask) { r.set(`<div class="show"><div class="ac kE happy">${pic("open-book")}</div></div>`); await r.P("ask"); }
    await r.rounds(a.ask ? "" : "quiz", a.it, async it => { const e = draw(it); await ask(it); await readO(e); const c = e.find(x => x.dataset.ok); await r.hand(c); c.classList.add("yes"); fx("good"); await say(c); await r.wait(500); },
      async (it, i, help) => { const e = draw(it); relisten(it, e); await ask(it); if (!help) await readO(e); const ok = await r.choose(e, x => x.dataset.ok, { glow: help }); if (!help) mark(a.ask ? "und" : it.e ? "rea" : "lis", it.q, ok); fx("good"); const c = e.find(x => x.dataset.ok); await say(c); await r.yay(); }, { skip: !dem });
    ST.seen[k] = (ST.seen[k] || 0) + 1;
  },
  async track(r, a) {
    await r.rounds("track", a.ls, async t => { r.set(`<p class="big">${words(t)}</p>`); const w = $$(".wd", r.b); await r.hand(w[0], false); await r.sen(t, r.b); for (const x of w) { await r.hand(x); x.classList.add("on"); } }, async (t, i, help) => { r.set(`<p class="big">${words(t)}</p>`); const w = $$(".wd", r.b); for (let j = 0; j < w.length; j++) { const ok = await r.choose(w.slice(j), w[j], { glow: help }); w[j].classList.remove("yes"); w[j].classList.add("on"); w.forEach(x => x.classList.remove("no")); } await r.sen(t, r.b); await r.yay(); });
    if (a.ls.length < 2) await r.wait(200);
  },
  rhyme: (r, a) => odd(r, "rhyme", a.it.map(x => ({ all: x, o: x[2] }))),
  first: (r, a) => odd(r, "first", a.it.map(x => ({ all: [...x.a, x.o], o: x.o }))),
  async clap(r, a) {
    const draw = x => { r.b.dataset.n = x.n; r.set(`<div class="show col">${icn(x.w) ? `<div class="popin">${pic(icn(x.w))}</div>` : ""}<div class="beats">${"<i></i>".repeat(x.n)}</div></div><button class="drumb" aria-label="Vỗ">${pic("drum")}</button>`); return $(".drumb", r.b); }, hit = (d, n) => { fx("drum1"); FX.stomp1(); d.classList.remove("hit"); void d.offsetWidth; d.classList.add("hit"); $$(".beats i", r.b)[n]?.classList.add("on"); };
    await r.rounds("clap", a.it.slice(0, 5), async x => { const d = draw(x); await r.word(x.w); for (let i = 0; i < x.n; i++) { await r.hand(d); hit(d, i); await r.wait(120); } await r.word(x.w); }, async (x, i, help) => {
      const d = draw(x); if (!help) $(".beats", r.b).innerHTML = ""; await r.word(x.w); let n = 0, ok; for (; ;) { n = 0; await r.w(new Promise(res => { let t; d.onclick = () => { hit(d, n++); if (!help) $(".beats", r.b).insertAdjacentHTML("beforeend", "<i class=on></i>"); clearTimeout(t); t = setTimeout(res, 1300); }; })); d.onclick = null; if (ok === undefined) ok = n === x.n; if (n === x.n) break; fx("wrong"); await r.P("again"); $(".beats", r.b).innerHTML = help ? "<i></i>".repeat(x.n) : ""; await r.word(x.w); }
      if (!help) mark("snd", x.w, ok); await r.yay();
    });
  },
  async same(r, a) {
    const draw = x => { r.set(`<div class="show">${spk()}</div><div class="opts two2"><button class="opt" data-k="1">${ico("eq")}<span>Giống nhau</span></button><button class="opt" data-k="0">${ico("ne")}<span>Khác nhau</span></button></div>`); $(".spk", r.b).onclick = () => { if (!A.cur) hear(x).catch(() => { }); }; return $$(".opt", r.b); }, hear = async x => { await r.word(x[0]); await r.wait(350); await r.word(x[1]); };
    await r.rounds("same", a.it.slice(0, 6), async x => { const e = draw(x); await hear(x); await r.hand(e[x[0] === x[1] ? 0 : 1]); fx("good"); }, async (x, i, help) => { const e = draw(x); await hear(x); const ok = await r.choose(e, e[x[0] === x[1] ? 0 : 1], { glow: help, again: () => hear(x) }); if (!help) mark("snd", x.join("/"), ok); await r.yay(); });
  },
  async robot(r, a) {
    const draw = w => { const o = shuffle([w, ...pickN(a.it, 2, [w])]); r.set(`<div class="show"><button class="ac kE" id="rb">${pic("robot")}</button></div><div class="grid g3">${o.map(x => card(x)).join("")}</div>`); return $$(".card", r.b); }, speak = async w => { const e = $("#rb", r.b); for (const [, p] of parts(w)) if (p) { e.classList.add("talk"); await r.ph(p); e.classList.remove("talk"); await r.wait(260); } };
    await r.rounds("robot", a.it, async w => { const e = draw(w); await speak(w); await r.word(w); await r.hand(e.find(x => x.dataset.w === w)); fx("good"); }, async (w, i, help) => { const e = draw(w); $("#rb", r.b).onclick = () => { if (!A.cur) speak(w).catch(() => { }); }; await speak(w); const ok = await r.choose(e, x => x.dataset.w === w, { glow: help, again: () => speak(w) }); if (!help) mark("snd", w, ok); await r.word(w); await r.yay(); });
  },
  blend: (r, a) => blendW(r, a.w.map(w => ({ w })), "blend"),
  syl: (r, a) => blendW(r, a.it.map(x => ({ w: x.w, p: x.p })), "syl"),
  async fam(r, a) {
    const draw = () => { r.set(`<div class="fam"><div class="slot" id="on"></div><div class="rime" style="--c:${hue(a.r)}">${esc(a.r)}</div></div><div class="mean"></div><div class="tray">${a.on.map(o => `<button class="tile" style="--c:${hue(o)}">${esc(o)}</button>`).join("")}</div>`); return $$(".tray .tile", r.b); };
    const make = async (t, w) => { const s = $("#on", r.b); s.innerHTML = `<span class="tile" style="--c:${t.style.getPropertyValue("--c")}">${t.textContent}</span>`; fx("pop"); await r.ph(parts(w)[0][1]); await r.wait(150); $(".fam", r.b).classList.add("join"); fx("whoosh"); await r.wait(260); await r.word(w); $(".mean", r.b).outerHTML = meanBox(w); await r.wait(500); $(".fam", r.b)?.classList.remove("join"); };
    await r.once("fam", async () => { const e = draw(); await r.hand(e[0]); await make(e[0], a.w[0]); }, async () => { const e = draw(), left = new Set(e); r.phase("you"); while (left.size) { const t = await r.tap([...left]); await make(t, a.w[e.indexOf(t)]); t.classList.add("used"); left.delete(t); } await r.yay(); });
  },
  async mean(r, a) {
    const it = shuffle(a.w).slice(0, 5), draw = w => { const o = shuffle([w, ...pickN(a.w.filter(x => icn(x) !== icn(w)), 2, [w])]); r.set(`<div class="bigw" style="--n:${w.length}">${esc(show(w))}</div><div class="grid g3">${o.map(x => card(x)).join("")}</div>`); return $$(".card", r.b); };
    await r.rounds("mean", it, async w => { const e = draw(w); await sound(r, w); await r.word(w); await r.hand(e.find(x => x.dataset.w === w)); fx("good"); await r.wait(400); }, async (w, i, help) => { const e = draw(w); const ok = await r.choose(e, x => x.dataset.w === w, { glow: help }); if (!help) mark("dec", w, ok); await r.word(w); if (W(w).m) await r.vi(W(w).m); await r.yay(); });
  },
  async spell(r, a) {
    const pool = [...new Set(DB.les.slice(0, LI(r.code) + 1).slice(-6).flatMap(l => l.gp.map(x => x[0])))], draw = w => { const s = parts(w), xs = pickN(pool.filter(x => !x.includes("_") && x.length < 4), s.length > 6 ? 1 : 2, s.map(x => x[0])); r.set(`<div class="spw">${icn(w) ? pic(icn(w)) : ""}${spk()}</div><div class="slots" style="${fitv(s.map(x => x[0]))}">${s.map(x => `<i class="slot${x[1] ? "" : " sil"}"></i>`).join("")}</div><div class="tray">${shuffle([...s.map(x => x[0]), ...xs]).map(t => `<button class="tile" style="--c:${hue(t)}">${esc(t)}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(w).catch(() => { }); }; return [s, $$(".slot", r.b), $$(".tray .tile", r.b)]; };
    const put = async (sl, t, p) => { sl.innerHTML = `<span class="tile" style="--c:${t.style.getPropertyValue("--c")}">${t.textContent}</span>`; t.classList.add("used"); fx("pop"); if (p) await r.ph(p); };
    await r.rounds("spell", a.w, async w => { const [s, sl, ts] = draw(w); await r.word(w); for (let i = 0; i < s.length; i++) { const t = ts.find(x => !x.classList.contains("used") && x.textContent === s[i][0]); await r.hand(t); await put(sl[i], t, s[i][1]); } await r.word(w); }, async (w, i, help) => {
      const [s, sl, ts] = draw(w); await r.word(w); let ok = true; for (let j = 0; j < s.length; j++) { sl[j].classList.add("cur"); const live = ts.filter(x => !x.classList.contains("used")), R = x => x.textContent === s[j][0]; let t; const o1 = await r.choose(live, x => R(x) && (t = x), { glow: help }); ok = ok && o1; live.forEach(x => x.classList.remove("no", "yes", "glow")); sl[j].classList.remove("cur"); await put(sl[j], t, s[j][1]); } if (!help) mark("wri", w, ok); await r.word(w); if (W(w).m) await r.vi(W(w).m); await r.yay(); });
  },
  async hear(r, a) {
    const it = a.it.flatMap((s, i) => (s.length > 2 ? [s[i % s.length], s[(i + 1) % s.length]] : [s[i % 2]]).map(w => ({ w, s }))), draw = x => { r.set(`<div class="show">${spk()}</div><div class="opts wd3">${shuffle(x.s).map((w, i) => `<button class="opt en" data-w="${esc(w)}" style="--i:${i}">${esc(show(w))}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(x.w).catch(() => { }); }; return $$(".opt", r.b); };
    await r.rounds("hear", it.slice(0, 7), async x => { const e = draw(x); await r.word(x.w); await r.wait(300); await r.word(x.w); await r.hand(e.find(y => y.dataset.w === x.w)); fx("good"); await sound(r, x.w); }, async (x, i, help) => { const e = draw(x); await r.word(x.w); const ok = await r.choose(e, y => y.dataset.w === x.w, { glow: help, again: () => r.word(x.w) }); if (!help) mark("dec", x.w, ok); await r.yay(); });
  },
  async last(r, a) {
    const all = [...new Set(a.it.map(x => x[1]))], draw = x => { const o = shuffle([x[1], ...pickN(all, 2, [x[1]])]); r.set(`<div class="spw">${icn(x[0]) ? pic(icn(x[0])) : ""}${spk()}</div><div class="opts wd3">${o.map(t => `<button class="opt en" data-t="${t}">${t}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(x[0]).catch(() => { }); }; return $$(".opt", r.b); }, P = x => parts(x[0]).at(-1)[1];
    await r.rounds("last", a.it, async x => { const e = draw(x); await r.word(x[0]); await r.wait(250); await r.ph(P(x)); await r.hand(e.find(y => y.dataset.t === x[1])); fx("good"); }, async (x, i, help) => { const e = draw(x); await r.word(x[0]); const ok = await r.choose(e, y => y.dataset.t === x[1], { glow: help, again: () => r.word(x[0]) }); if (!help) mark("snd", x.join(), ok); await r.ph(P(x)); await r.yay(); });
  },
  async swap(r, a) {
    const it = a.it.flatMap(c => c.slice(1).map((w, i) => ({ a: c[i], b: w }))).slice(0, 7);
    const draw = x => { const p = parts(x.a), q = parts(x.b), k = Math.max(0, q.findIndex((y, i) => !p[i] || p[i][0] !== y[0])); const o = shuffle([q[k][0], ...pickN(["m", "t", "d", "p", "n", "i", "a", "g", "s"], 2, [q[k][0], p[k]?.[0]])]); r.set(`<div class="tiles" style="${fitv(p.map(x => x[0]))}">${p.map((y, i) => `<span class="tile${i === k ? " hole" : ""}" style="--c:${hue(y[0])}">${esc(y[0])}</span>`).join("")}</div><div class="show sm2">${spk()}</div><div class="tray">${o.map(t => `<button class="tile" style="--c:${hue(t)}">${esc(t)}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(x.b).catch(() => { }); }; return [q, k, $$(".tray .tile", r.b)]; };
    const flip = async (k, t, x) => { const e = $$(".tiles .tile", r.b)[k]; e.classList.add("flipx"); fx("whoosh"); await r.wait(180); e.textContent = t.textContent; e.style.setProperty("--c", hue(t.textContent)); e.classList.remove("flipx"); await r.word(x.b); };
    await r.rounds("swap", it, async x => { const [q, k, ts] = draw(x); await r.word(x.a); await r.wait(300); await r.word(x.b); const t = ts.find(y => y.textContent === q[k][0]); await r.hand(t); await flip(k, t, x); }, async (x, i, help) => { const [q, k, ts] = draw(x); await r.word(x.a); await r.wait(300); await r.word(x.b); let t; const ok = await r.choose(ts, y => y.textContent === q[k][0] && (t = y), { glow: help, again: () => r.word(x.b) }); if (!help) mark("wri", x.b, ok); await flip(k, t, x); await r.yay(); });
  },
  async sort(r, a) {
    let it = shuffle(a.b.flatMap(b => b.w.slice(0, 5).map(w => ({ w, n: b.n })))).slice(0, 9); const draw = () => { r.set(`<div class="cardx"></div><div class="bins n${a.b.length}">${a.b.map(b => `<button class="bin" data-n="${esc(b.n)}" style="--c:${hue(b.n)}"><b>${esc(b.n.replace("_", "‑"))}</b><div class="in"></div>${pic("basket")}</button>`).join("")}</div>`); };
    const say = x => A.has("w:" + x.w) || W(x.w).s ? r.word(x.w) : r.sen(x.w), put = x => { $(".cardx", r.b).innerHTML = `<div class="opt en popin">${esc(show(x.w))}</div>`; fx("card"); }, drop = b => { $(".cardx .opt", r.b)?.classList.add("fallx"); $(".in", b).insertAdjacentHTML("beforeend", `<i>${esc($(".cardx", r.b).textContent)}</i>`); fx("plop"); };
    draw(); await r.rounds("", it, async x => { put(x); await r.vi(a.q); await say(x); const b = $$(".bin", r.b).find(y => y.dataset.n === x.n); await r.hand(b); }, async (x, i, help) => { put(x); await say(x); const e = $$(".bin", r.b), ok = await r.choose(e, y => y.dataset.n === x.n, { glow: help, again: () => say(x) }); if (!help) mark(W(x.w).s ? "dec" : "rea", x.w, ok); drop(e.find(y => y.dataset.n === x.n)); fx("ding"); await r.wait(420); e.forEach(y => y.classList.remove("yes", "no", "glow")); }); await r.yay(1);
  },
  async magic(r, a) {
    const draw = x => { r.set(`<div class="show col"><div class="tiles">${parts(x[0]).map(([t]) => `<span class="tile" style="--c:${hue(t)}">${esc(t)}</span>`).join("")}<span class="tile hole" id="eh">e</span></div><div class="mean"></div></div><button class="wand" aria-label="Chữ e phép thuật">${pic("magic-wand")}<b>e</b></button>`); return $(".wand", r.b); };
    const cast = async x => { fx("magic"); burst(r.b, 16); const h1 = $("#eh", r.b); h1.classList.remove("hole"); h1.classList.add("sil"); const v = $$(".tile", r.b)[parts(x[0]).findIndex(p => /^[aeiou]$/.test(p[0]))]; v?.classList.add("on"); await r.word(x[1]); $(".mean", r.b).outerHTML = meanBox(x[1]); };
    await r.rounds("magic", a.it, async x => { const w = draw(x); await r.word(x[0]); await r.hand(w); await cast(x); await r.wait(500); }, async (x, i, help) => { const w = draw(x); await r.word(x[0]); await r.tap([w]); await cast(x); await r.wait(700); if (!help) { const o = shuffle(x), t = o[Math.random() * 2 | 0]; r.set(`<div class="show">${spk()}</div><div class="opts wd3">${o.map(y => `<button class="opt en" data-w="${y}">${esc(show(y))}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(t).catch(() => { }); }; await r.word(t); const ok = await r.choose($$(".opt", r.b), y => y.dataset.w === t, { again: () => r.word(t) }); mark("dec", t, ok); } await r.yay(); });
  },
  async sylspell(r, a) {
    const all = a.it.flatMap(x => x.p), draw = x => { r.set(`<div class="spw">${icn(x.w) ? pic(icn(x.w)) : ""}${spk()}</div><div class="slots" style="${fitv(x.p)}">${x.p.map(() => `<i class="slot wide"></i>`).join("")}</div><div class="tray">${shuffle([...x.p, ...pickN(all, 2, x.p)]).map(t => `<button class="tile" style="--c:${hue(t)}">${esc(t)}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(x.w).catch(() => { }); }; return [$$(".slot", r.b), $$(".tray .tile", r.b)]; }, put = (s, t) => { s.innerHTML = `<span class="tile" style="--c:${hue(t.textContent)}">${t.textContent}</span>`; t.classList.add("used"); fx("pop"); };
    await r.rounds("spell", a.it, async x => { const [s, t] = draw(x); await r.word(x.w); for (let i = 0; i < x.p.length; i++) { const q = t.find(y => y.textContent === x.p[i] && !y.classList.contains("used")); await r.hand(q); put(s[i], q); } await r.word(x.w); }, async (x, i, help) => { const [s, t] = draw(x); await r.word(x.w); let ok = true; for (let j = 0; j < x.p.length; j++) { let q; const live = t.filter(y => !y.classList.contains("used")); ok = await r.choose(live, y => y.textContent === x.p[j] && (q = y), { glow: help }) && ok; live.forEach(y => y.classList.remove("no", "yes", "glow")); put(s[j], q); } if (!help) mark("wri", x.w, ok); await r.word(x.w); await r.yay(); });
  },
  async beat(r, a) {
    const draw = x => { r.set(`<div class="show">${spk()}</div><div class="tiles">${x.p.map((t, i) => `<button class="tile" data-i="${i + 1}" style="--c:${hue(t)}">${esc(t)}</button>`).join("")}</div>${meanBox(x.w)}`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(x.w).catch(() => { }); }; return $$(".tile", r.b); }, big = e => { e.classList.add("loud"); FX.stomp1(); };
    await r.rounds("beat", a.it, async x => { const e = draw(x); await r.word(x.w); await r.hand(e[x.n - 1]); big(e[x.n - 1]); await r.word(x.w); }, async (x, i, help) => { const e = draw(x); await r.word(x.w); const ok = await r.choose(e, e[x.n - 1], { glow: help, again: () => r.word(x.w) }); if (!help) mark("snd", x.w, ok); big(e[x.n - 1]); await r.word(x.w); await r.yay(); });
  },
  async phrase(r, a) {
    const draw = x => { r.set(`<p class="big chunks">${x.map(c => `<span class="chunk">${words(c)}</span>`).join(" ")}</p>`); return $$(".chunk", r.b); };
    await r.rounds("phrase", a.it, async x => { const e = draw(x); for (let i = 0; i < x.length; i++) { e[i].classList.add("on"); await r.sen(x[i]); e[i].classList.remove("on"); } await r.sen(x.join(" "), r.b); }, async (x, i, help) => { const e = draw(x); if (help) for (let j = 0; j < x.length; j++) { e[j].classList.add("on"); await r.sen(x[j]); await r.wait(900); e[j].classList.remove("on"); } else { await r.next("Con đọc xong"); } await r.sen(x.join(" "), r.b); await r.yay(); });
  },
  async cloze(r, a) {
    const draw = x => { r.set(`<p class="big">${esc(x.a)}<span class="gap">?</span>${esc(x.b)}</p><div class="opts wd3">${shuffle(x.o).map(o => `<button class="opt en" data-t="${esc(o)}">${esc(o)}</button>`).join("")}</div>`); return $$(".opt", r.b); }, fill = x => { const g = $(".gap", r.b); g.textContent = x.o[0]; g.classList.add("ok"); };
    await r.rounds("cloze", a.it, async x => { const e = draw(x); await r.wait(900); await r.hand(e.find(y => y.dataset.t === x.o[0])); fill(x); fx("good"); await r.sen(x.f); }, async (x, i, help) => { const e = draw(x), ok = await r.choose(e, y => y.dataset.t === x.o[0], { glow: help }); if (!help) mark("rea", x.f, ok); fill(x); await r.sen(x.f); await r.yay(); });
  },
  order: (r, a) => orderS(r, a.ls.map(t => ({ en: t })), "order"),
  async join(r, a) {
    const draw = x => { const p = x[0].split(" "); r.set(`<div class="jn">${p.map((t, i) => `<span class="tile" style="--c:${HUES[i * 3 + 1]}">${esc(t)}</span>`).join("")}</div><div class="opts wd3">${shuffle([x[1], ...pickN(a.it.map(y => y[1]), 2, [x[1]])]).map(o => `<button class="opt en" data-t="${esc(o)}">${esc(o)}</button>`).join("")}</div>`); return $$(".opt", r.b); }, done = async x => { $(".jn", r.b).classList.add("go"); fx("boing"); await r.wait(350); $(".jn", r.b).innerHTML = `<span class="tile on" style="--c:${HUES[5]}">${esc(x[1])}</span>`; A.has("w:" + x[1]) ? await r.word(x[1]) : await r.sen(x[1]); };
    await r.rounds("join", a.it.slice(0, 7), async x => { const e = draw(x); await r.wait(700); await r.hand(e.find(y => y.dataset.t === x[1])); await done(x); }, async (x, i, help) => { const e = draw(x), ok = await r.choose(e, y => y.dataset.t === x[1], { glow: help }); if (!help) mark("rea", x[1], ok); await done(x); await r.yay(); });
  },
  async pick(r, a) {
    const draw = x => { r.set(`<div class="spw">${icn(x.w) ? pic(icn(x.w)) : ""}${spk()}</div><p class="big">${x.t.split("_").map(esc).join('<span class="gap">?</span>')}</p><div class="opts wd3">${shuffle(x.o).map(o => `<button class="opt en" data-t="${o}">${o}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(x.w).catch(() => { }); }; return $$(".opt", r.b); }, fill = x => { const g = $(".gap", r.b); g.textContent = x.o[0]; g.classList.add("ok"); };
    await r.rounds("pickg", a.it, async x => { const e = draw(x); await r.word(x.w); await r.hand(e.find(y => y.dataset.t === x.o[0])); fill(x); fx("good"); }, async (x, i, help) => { const e = draw(x); await r.word(x.w); const ok = await r.choose(e, y => y.dataset.t === x.o[0], { glow: help, again: () => r.word(x.w) }); if (!help) mark("wri", x.w, ok); fill(x); await r.yay(); });
  },
  async fixit(r, a) {
    const draw = x => { const g = x[1], alt = g.replace(/[.!?]$/, "") === x[0].replace(/[.!?]$/, "") ? g[0].toLowerCase() + g.slice(1) : g.replace(/[.!?]"?$/, ""), o = shuffle([...new Set([g, x[0], alt])]); r.set(`<p class="big bad">${esc(x[0])}</p><div class="opts one">${o.map(t => `<button class="opt en" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>`); return $$(".opt", r.b); };
    await r.rounds("fixit", a.it, async x => { const e = draw(x); await r.wait(900); await r.hand(e.find(y => y.dataset.t === x[1])); fx("good"); await r.sen(x[1]); }, async (x, i, help) => { const e = draw(x), ok = await r.choose(e, y => y.dataset.t === x[1], { glow: help }); if (!help) mark("wri", x[1], ok); await r.sen(x[1]); await r.yay(); });
  },
  async seq(r, a) {
    const draw = () => { r.set(`<ol class="seqd"></ol><div class="opts one">${shuffle(a.ls).map(t => `<button class="opt en" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>`); return $$(".opt", r.b); }, put = e => { $(".seqd", r.b).insertAdjacentHTML("beforeend", `<li>${esc(e.dataset.t)}</li>`); e.remove(); fx("pop"); };
    await r.once("seq", async () => { let e = draw(); for (const t of a.ls.slice(0, 2)) { const x = e.find(y => y.dataset.t === t); await r.hand(x); put(x); await r.sen(t); } }, async () => { let e = draw(), ok = true; for (const t of a.ls) { let x; e.forEach(y => y.classList.remove("no")); ok = await r.choose(e, y => y.dataset.t === t && (x = y)) && ok; put(x); e = e.filter(y => y !== x); } mark("rea", a.ls[0], ok); for (const t of a.ls) await r.sen(t); await r.yay(1); });
  },
  async heart(r, a) {
    const ws = a.w, big = w => { r.set(`<div class="show col"><div class="heartw">${pic("red-heart")}<b>${esc(show(w))}</b></div>${meanBox(w)}</div>`); };
    await r.rounds("heart", ws, async w => { big(w); await r.word(w); await r.wait(300); for (const c of w.replace(/[^a-z]/gi, "").toLowerCase()) await r.w(A.play("n:" + c, { rate: 1.25 })); await r.word(w); }, async w => {
      r.phase("you"); const pool = [...ws, "the", "said", "was", "you", "they", "are", "to", "of"], o = shuffle([w, ...pickN(pool, 3, [w])]); r.set(`<div class="show">${spk()}</div><div class="sky2">${o.map((t, i) => bub(show(t), i, "wdb")).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.word(w).catch(() => { }); }; await r.word(w); const ok = await r.choose($$(".bub", r.b), x => x.dataset.t === show(w), { again: () => r.word(w) }); mark("dec", w, ok); fx("pop"); await r.word(w); await r.yay();
    }, { tog: "hear" });
  },
  async sent(r, a) {
    await r.rounds("sent", a.s, async t => { r.set(`<p class="big">${words(t)}</p>`); await r.sen(t, r.b); await r.wait(300); }, async (t, i, help) => { r.set(`<p class="big">${words(t)}</p>`); tapWords(r); if (help) { await r.sen(t, r.b, "", { rate: .9 }); } await r.next("Con đọc xong"); await r.sen(t, r.b); await r.yay(); }, { skip: ST.seen.sent > 6 }); ST.seen.sent = (ST.seen.sent || 0) + 1;
  },
  dict: (r, a) => orderS(r, a.s, "dict"),
  async story(r, a) {
    r.phase("demo"); const pages = a.b;
    for (; ;) { try { r.set(`<div class="book"><div class="scene"></div><div class="sub"></div></div>`, "wide"); const sc = new Scene($(".scene", r.b), { cam: 1 }); try { MU.play("story", seedOf(r.code)); $(".sub", r.b).innerHTML = `<b class="tt">${esc(a.t)}</b>`; if (pages[0].bg) sc.bg(pages[0].bg); await r.P("story"); await r.sen(a.t); await beats(r, sc, pages, $(".sub", r.b)); } finally { MU.stop(); setTimeout(() => sc.destroy(), 0); } break; } catch (e) { if (e !== REDO || r.dead) throw e; r.arm(); } }
    const en = pages.map((b, i) => [b, i]).filter(([b]) => b.t && b.w !== "vi" && !/\{/.test(b.t)); let n = 0; r.phase("you");
    for (const [b, i] of en) { for (; ;) {
      try {
        r.set(`<div class="book"><div class="sw"><div class="scene"></div><div class="cover">${pic("open-book")}<span>Đọc xong mới mở tranh nhé</span></div></div><p class="big">${words(b.t)}</p></div>`, "wide"); const sc = new Scene($(".scene", r.b), { cam: 1 }); try { for (let j = 0; j <= i; j++) sc.beat({ ...pages[j], a: (pages[j].a || []).filter(x => x[0] !== "~" && (j === i || !x.includes("dance"))) }); tapWords(r); if (!n) await r.P("storyy"); await r.next("Con đọc xong"); $(".cover", r.b).classList.add("up"); fx("whoosh"); (b.a || []).filter(x => x[0] === "~").forEach(x => fx(x.slice(1))); const ac = sc.talk(b.w, true); await r.sen(b.t, r.b, b.w || ""); ac && ac.el.classList.remove("talk"); await r.wait(350); } finally { sc.destroy(); } break;
      } catch (e) { if (e !== REDO || r.dead) throw e; r.arm(); await r.sen(b.t, r.b, b.w || ""); }
      } dot(++n / en.length); }
    r.phase(""); await r.P("storyd"); await r.yay(1); ST.books = [...new Set([...(ST.books || []), r.code])]; Store.save();
  },
  async test(r, a) {
    const dW = r.L.w.find(w => W(w).s && icn(w) && A.has("w:" + w)) || r.L.w.find(w => W(w).s && A.has("w:" + w)) || Object.keys(DB.w).find(w => W(w).s && w.length === 3 && A.has("w:" + w) && !a.r.includes(w)) || a.r[0], xk = p => "x:" + p.w + ":" + p.s.map(s => s[1]).filter(Boolean).join(" "); const lib = {}; a.r.forEach(w => lib[w] = "w:" + w); a.p.forEach(p => lib[p.w] = Object.keys(A.idx[r.code] || {}).find(k => k.startsWith("x:" + p.w + ":")) || xk(p));
    const draw = (w, seg, fake) => { const near = [...a.p.filter(p => p.w !== w).map(p => p.w), ...(fake ? a.r : [])], o = shuffle([w, ...[...(fake ? near.slice(0, 1) : []), ...decoyWords(r, w, 3)].filter(x => x !== w && A.has(lib[x] || "w:" + x)).slice(0, 2)]); r.set(`<div class="spw">${fake ? `<div class="alien">${pic("alien")}</div>` : ""}<div class="bigw" style="--n:${w.length}">${esc(w)}</div></div><div class="hearo">${o.map((x, i) => `<div class="ho"><button class="spk" data-w="${esc(x)}">${ico("spk")}</button><button class="btn ghost" data-w="${esc(x)}">Chọn</button></div>`).join("")}</div>${adultRow()}`); $$(".spk", r.b).forEach(b => b.onclick = () => { fx("tap"); b.classList.add("heard"); A.play(lib[b.dataset.w] || "w:" + b.dataset.w); }); return $$(".btn.ghost", r.b); };
    const do1 = (kind, list, segOf) => r.rounds(kind, list, async x => { const w = x.demo || x.w || x; const e = draw(w, null, kind === "pseudo"); await sound(r, w, x.s); if (kind === "pseudo") await r.w(A.play(lib[w])); else await r.word(w); for (const b of $$(".spk", r.b)) { await r.hand(b); await r.w(A.play(lib[b.dataset.w] || "w:" + b.dataset.w)); if (b.dataset.w === w) break; } await r.hand(e.find(y => y.dataset.w === w)); fx("good"); }, async (x, i, help) => { const w = x.demo || x.w || x, fake = kind === "pseudo", e = draw(w, null, fake); adultHook(r, fake ? "pse" : "new", w); const ok = await r.choose(e, y => y.dataset.w === w, { glow: help }); if (!help) mark(fake ? "pse" : "new", w, ok); fake ? await r.w(A.play(lib[w])) : await r.word(w); if (!fake && W(w).m) await r.vi(W(w).m); await r.yay(); });
    if (a.r.length) await do1("test", [{ demo: dW }, ...a.r]); if (a.p.length) { const p = a.p.filter(x => A.has(lib[x.w])); if (p.length) await do1("pseudo", p.length > 1 ? p : [p[0], p[0]]); }
  },
  async say(r, a) {
    const it = a.w ? a.w : a.s, sen = !a.w; await r.rounds("", it.slice(0, 4), async t => { r.set(`<div class="${sen ? "big" : "bigw"}" style="--n:${t.length}">${sen ? words(t) : esc(show(t))}</div>`); if (!sen) await sound(r, t); sen ? await r.sen(t, r.b) : await r.word(t); }, async (t, i, help) => {
      r.set(`<div class="${sen ? "big" : "bigw"}" style="--n:${t.length}">${sen ? words(t) : esc(show(t))}</div>${VC.can() ? "" : adultRow()}`); const model = () => sen ? r.sen(t, r.b) : r.word(t);
      if (VC.can()) { if (i < 2) await r.P("say"); await VC.turn(r, t, { key: wkey(t), model }); await r.yay(); }
      else { adultHook(r, "read", t); if (i < 2) await r.P("sayp"); await r.next("Con đọc xong"); await model(); await r.yay(); }
    }, { tog: "sndt" });
  },
  /** Read aloud and be judged, then see the list. */
  async judge(r, a) {
    const J = []; for (let i = 0; i < a.it.length; i++) { const t = a.it[i], sen = / /.test(t), model = () => sen ? r.sen(t, r.b) : r.word(t); r.phase("demo"); r.set(`<div class="dots">${a.it.map((_, j) => `<i class="${j <= i ? "on" : ""}"></i>`).join("")}</div><div class="${sen ? "big" : "bigw"}" style="--n:${t.length}">${sen ? words(t) : esc(show(t))}</div>`); await r.wait(300); await model(); r.phase("you"); if (!i) await r.P("say"); const s = await VC.turn(r, t, { key: wkey(t), model }); if (s != null) J.push([t, s]); }
    if (!J.length) return; const m = Math.round(J.reduce((x, y) => x + y[1], 0) / J.length * 100); (ST.jg ||= {})[a.id] = Math.max(ST.jg?.[a.id] || 0, m); Store.save(); r.phase(""); fx("cheer"); burst(r.b, 16);
    r.set(`<div class="sumj"><div class="pct" style="--p:${m}"><b>${m}</b><small>điểm</small></div><div class="jl">${J.map(([t, s], i) => `<button data-i="${i}" class="v${s === 1 ? 2 : s >= .7 ? 1 : 0}">${ico("spk")}<span><b>${esc(t)}</b></span><em>${Math.round(s * 100)}</em></button>`).join("")}</div><p class="note">Điểm là phần trăm số từ máy nghe ra. Máy chưa chấm từng âm.</p></div>`); $$(".jl button", r.b).forEach(b => b.onclick = () => A.play(wkey(J[+b.dataset.i][0]))); await r.next("Xong");
  },
  async read(r, a) {
    const draw = () => { r.set(`<article class="pass">${a.i ? pic(a.i, "lead") : ""}<h2>${words(a.t)}</h2>${a.ps.map(p => `<${p.k === "h" ? "h3" : "p"} class="${p.k}">${p.s.map(s => `<span class="sn1">${words(s)}</span>`).join(" ")}</${p.k === "h" ? "h3" : "p"}>`).join("")}</article>`, "scroll"); return $$(".sn1", r.b); }, all = a.ps.flatMap(p => p.s);
    await r.once("read", async () => { const e = draw(); await r.sen(a.t, $("h2", r.b)); for (let i = 0; i < all.length; i++) { e[i].scrollIntoView({ block: "center", behavior: "smooth" }); await r.sen(all[i], e[i]); await r.wait(180); } }, async () => { draw(); r.phase("you"); r.b.classList.remove("lock"); tapWords(r); await r.P("ready"); const n = all.join(" ").split(/\s+/).length, t0 = Date.now(); await r.next("Con đọc xong"); const wpm = Math.round(n / ((Date.now() - t0) / 60000)); if (wpm > 8 && wpm < 260 && !r.quiet) { ((ST.l[r.code] ||= { s: [] }).wpm ||= []).push(wpm); Store.save(); } r.b.append(h(`<div class="foot">${adultRow()}</div>`)); adultHook(r, "read", a.t); await r.next(); await r.yay(1); });
  },
  async plan(r, a) {
    const sv = (ST.wr ||= {}), k = r.code + ":plan"; await r.once("plan", async () => { r.set(`<h2 class="cq">${esc(a.q)}</h2><div class="pf">${a.f.map((f, i) => `<label>${esc(f)}<input id="pf${i}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`).join("")}</div>`, "scroll"); const ex = { Topic: "the beach", Who: "a shy fox", Where: "in the forest" }; const f = $("#pf0", r.b), t = ex[a.f[0].split(/[: ]/)[0]] || "my idea"; await r.hand(f); for (let i = 1; i <= t.length; i++) { f.value = t.slice(0, i); if (i % 2) fx("pen"); await r.wait(70); } await r.wait(600); }, async () => { r.phase("you"); $$(".pf input", r.b).forEach((x, i) => { x.value = sv[k]?.[i] || ""; x.oninput = () => { sv[k] = $$(".pf input", r.b).map(y => y.value); Store.save(); }; }); for (; ;) { await r.next(); if ($$(".pf input", r.b).filter(x => x.value.trim()).length >= Math.ceil(a.f.length / 2)) break; fx("hmm"); await r.P("plan"); } await r.yay(); });
  },
  async compose(r, a) {
    const sv = (ST.wr ||= {}), k = r.code + ":" + a.q.slice(0, 30), plan = sv[r.code + ":plan"]; const CK = { cap: ["Chữ đầu câu viết hoa", t => /^\s*["“]?[A-Z]/.test(t) && !/[.!?]\s+[a-z]/.test(t)], end: ["Cuối câu có dấu chấm, chấm hỏi hoặc chấm than", t => /[.!?]["”]?\s*$/.test(t)], space: ["Các từ cách nhau", t => t.trim().split(/\s+/).length >= Math.min(3, a.n) && !/[a-z]{16,}/i.test(t)], para: ["Viết thành đoạn, từ ba câu trở lên", t => (t.match(/[.!?]/g) || []).length >= 3], quote: ["Có lời nói trong ngoặc kép", t => /["“][^"”]+["”]/.test(t)] };
    const head = `<div class="cq"><h2>${esc(a.q)}</h2><div class="cim">${a.i.map(n => pic(n)).join("")}</div></div>`; await r.once("comp", async () => { r.set(`${head}<div class="pass md"><small>Bài mẫu</small><p>${a.m.map(s => `<span class="sn1">${words(s)}</span>`).join(" ")}</p></div>`, "scroll"); if (a.e) await r.sen(a.q); else await r.vi(a.q); const e = $$(".sn1", r.b); for (let i = 0; i < a.m.length; i++) await r.sen(a.m[i], e[i]); await r.wait(300); }, async () => {
      r.phase("you"); r.set(`${head}${plan ? `<ul class="plan">${plan.filter(Boolean).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<textarea id="cmp" rows="${a.n > 20 ? 9 : 4}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Bài viết của con"></textarea><ul class="ck">${[...a.ck.map(c => `<li data-c="${c}">${CK[c][0]}</li>`), `<li data-c="n">Từ ${a.n} từ trở lên <b id="wn"></b></li>`].join("")}</ul>`, "scroll"); const x = $("#cmp", r.b); x.value = sv[k] ?? (a.st ? a.st + " " : ""); const test = c => c === "n" ? x.value.trim().split(/\s+/).filter(Boolean).length >= a.n : CK[c][1](x.value), up = () => { sv[k] = x.value; Store.save(); $("#wn").textContent = `(${x.value.trim().split(/\s+/).filter(Boolean).length})`; $$(".ck li", r.b).forEach(l => l.classList.toggle("ok", test(l.dataset.c))); }; x.oninput = up; up(); await r.P("compy"); let tries = 0;
      for (; ;) { await r.next("Con viết xong"); const bad = $$(".ck li:not(.ok)", r.b); if (!bad.length || tries > 2) { mark("wri", a.q, !tries); break; } tries++; fx("hmm"); bad[0].classList.add("shk"); await r.vi(DB.P.compy); setTimeout(() => bad[0].classList.remove("shk"), 600); } r.b.append(h(`<div class="foot">${adultRow()}</div>`)); adultHook(r, "write", a.q); await r.yay(1); await r.next();
    });
  },
  film: (r, a) => film(r, a),
};
FX.stomp1 = () => { tone(130, .2, { to: 55, v: .9 }); hiss(900, .05, { v: .3 }); }; FX.drum1 = FX.stomp1;

/* ---------- helpers used by several activities ---------- */
async function bubbles(r, kind, items, key, pool, okset) {
  const draw = t => { const o = shuffle([t, ...pickN(pool(t), 3, okset ? okset(t) : [t])]); r.set(`<div class="show">${spk()}</div><div class="sky2">${o.map((x, i) => bub(x, i)).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) A.play(key(t)); }; return $$(".bub", r.b); }, hear = async t => { await r.w(A.play(key(t))); await r.wait(260); };
  if (items.length > 1 && items[0] === items[1] && new Set(items).size > 1) items.push(items.shift());
  await r.rounds(kind, items, async t => { const e = draw(t); await hear(t); await hear(t); const x = e.find(y => y.dataset.t === t); await r.hand(x); x.classList.add("boom"); fx("pop"); await hear(t); }, async (t, i, help) => { const e = draw(t); await hear(t); const ok = await r.choose(e, y => y.dataset.t === t, { glow: help, again: () => hear(t) }); if (!help) mark("snd", t, ok); e.find(y => y.dataset.t === t).classList.add("boom"); fx("pop"); await hear(t); await r.yay(); });
}
async function odd(r, kind, items) {
  const draw = x => { r.set(`<div class="show">${spk()}</div><div class="grid g3">${shuffle(x.all).map(w => card(w)).join("")}</div>`); return $$(".card", r.b); }, hear = async e => { for (const c of e) { c.classList.add("on"); await r.word(c.dataset.w); c.classList.remove("on"); await r.wait(150); } };
  await r.rounds(kind, items, async x => { const e = draw(x); await hear(e); await r.hand(e.find(c => c.dataset.w === x.o)); fx("good"); await r.word(x.o); }, async (x, i, help) => { const e = draw(x); $(".spk", r.b).onclick = () => { if (!A.cur) hear(e).catch(() => { }); }; await hear(e); const ok = await r.choose(e, c => c.dataset.w === x.o, { glow: help, again: () => hear(e) }); if (!help) mark("snd", x.o, ok); await r.yay(); });
}
/** Say each sound of a printed word while its letters light up. */
async function sound(r, w, sg) { const box = $(".bigw", r.b); if (!box) return; box.innerHTML = parts(w, sg).map(([t, p]) => `<span class="${p ? "" : "sil"}" data-p="${p}">${esc(t)}</span>`).join(""); for (const s of $$("span", box)) if (s.dataset.p) { s.classList.add("on"); await r.ph(s.dataset.p); s.classList.remove("on"); await r.wait(110); } }
const wkey = t => / /.test(t) ? "s::" + t : ["w:" + t, "w:" + t.toLowerCase(), "s::" + t].find(k => A.has(k));
function tapWords(r) { $$(".wd", r.b).forEach(x => { x.classList.add("tapw"); x.onclick = () => { const w = x.textContent.replace(/[^A-Za-z']/g, ""), k = ["w:" + w, "w:" + w.toLowerCase()].find(k => A.has(k)); if (!k || Mic.on) return; x.classList.add("on"); A.play(k).then(() => x.classList.remove("on")); }; }); }
async function blendW(r, items, kind) {
  const draw = x => { const sg = x.p ? null : W(x.w).s; r.set(`<div class="blend">${x.p ? `<div class="tiles" style="${fitv(x.p)}">${x.p.map((t, i) => `<button class="tile" data-p="" style="--c:${hue(t)};--i:${i}">${esc(t)}</button>`).join("")}</div>` : tileRow(x.w, sg)}</div>${meanBox(x.w).replace('class="mean"', 'class="mean hid"')}`); const ts = $$(".tile", r.b); let fin; const done = new Promise(q => fin = q), s = slider(r, fin, v => lit(ts, v)); $(".blend", r.b).append(s); return [ts, s, done]; };
  const reveal = async x => { $(".tiles", r.b).classList.add("join"); await r.word(x.w); const m = $(".mean", r.b); m.classList.remove("hid"); if (W(x.w).i) fx("ding"); }, snd1 = async t => { t.classList.add("on"); if (t.dataset.p) await r.ph(t.dataset.p); else { fx("drum1"); await r.wait(260); } t.classList.remove("on"); };
  await r.rounds(kind, items, async x => { const [ts, s] = draw(x); for (const t of ts) if (!t.classList.contains("sil")) { await r.hand(t); await snd1(t); } await r.hand($(".car", s), false); r.unhand(); await r.w(s.auto(1300)); await reveal(x); if (W(x.w).m) await r.vi(W(x.w).m); await r.wait(300); }, async (x, i, help) => { const [ts, s, done] = draw(x); ts.forEach(t => t.onclick = () => { if (!A.cur) snd1(t).catch(() => { }); }); if (help) $(".car", s).classList.add("glow"); else if (i === 1) await r.P("blendy"); await r.w(done); await reveal(x); if (W(x.w).m && i < 4) await r.vi(W(x.w).m); await r.yay(); });
}
async function orderS(r, items, kind) {
  const all = items.flatMap(x => x.en.split(/\s+/)), draw = x => { const w = x.en.split(/\s+/); r.set(`<div class="show sm2">${spk()}${x.vi ? `<span class="hint">${esc(x.vi)}</span>` : ""}</div><p class="big line">${w.map(() => `<i class="slotw"></i>`).join("")}</p><div class="tray">${shuffle([...w, ...(w.length < 5 ? pickN(all, 1, w) : [])]).map(t => `<button class="wtile" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.sen(x.en).catch(() => { }); }; return [w, $$(".slotw", r.b), $$(".wtile", r.b)]; }, put = (s, t) => { s.textContent = t.dataset.t; s.classList.add("ok"); t.classList.add("used"); fx("pop"); };
  await r.rounds(kind === "dict" ? "dicty" : "order", items, async x => { const [w, s, t] = draw(x); await r.sen(x.en); for (let i = 0; i < w.length; i++) { const q = t.find(y => !y.classList.contains("used") && y.dataset.t === w[i]); await r.hand(q); put(s[i], q); } await r.sen(x.en); }, async (x, i, help) => {
    const [w, s, t] = draw(x); await r.sen(x.en); let ok = true; for (let j = 0; j < w.length; j++) { s[j].classList.add("cur"); let q; const live = t.filter(y => !y.classList.contains("used")); ok = await r.choose(live, y => y.dataset.t === w[j] && (q = y), { glow: help, again: () => r.sen(x.en) }) && ok; live.forEach(y => y.classList.remove("no", "yes", "glow")); s[j].classList.remove("cur"); put(s[j], q); } if (!help) mark(kind === "dict" ? "wri" : "rea", x.en, ok); await r.sen(x.en); await r.yay();
    if (kind === "dict") { r.set(`<div class="show sm2">${spk()}</div>${paper()}<p class="big cmpm" hidden>${esc(x.en)}</p>`); $(".spk", r.b).onclick = () => { if (!A.cur) r.sen(x.en).catch(() => { }); }; ink(r); await r.P("dict"); await r.sen(x.en); await r.next("Con viết xong"); const m = $(".cmpm", r.b); m.hidden = false; fx("ding"); await r.sen(x.en); r.b.append(h(`<div class="foot">${adultRow()}</div>`)); adultHook(r, "write", x.en); await r.next(); }
  });
}
/* handwriting: guided strokes on school lines */
const paper = () => `<div class="paper"><canvas></canvas><button class="btn ghost sm" id="clr">Xóa</button></div>`;
function ink(r) { const c = $(".paper canvas", r.b), x = c.getContext("2d"), dpr = devicePixelRatio || 1; const fit = () => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; x.scale(dpr, dpr); x.lineWidth = 7; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#3c50c8"; }; fit(); let on = false; const p = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; c.onpointerdown = e => { on = true; try { c.setPointerCapture(e.pointerId); } catch { } x.beginPath(); x.moveTo(...p(e)); x.lineTo(...p(e)); x.stroke(); }; c.onpointermove = e => { if (on) { x.lineTo(...p(e)); x.stroke(); } }; c.onpointerup = c.onpointercancel = () => on = false; $("#clr", r.b).onclick = () => { fx("whoosh"); x.clearRect(0, 0, c.width, c.height); }; }
function pad(r, ch, faint) {
  const g = STROKE[ch], W0 = g.width; r.set(`<div class="padw"><svg class="pad" viewBox="${W0 / 2 - 95} -22 190 178"><g class="ln"><path d="M-200 0H400M-200 100H400"/><path d="M-200 42H400" stroke-dasharray="6 7"/></g>${g.paths.map(p => `<path class="gh${faint ? " ft" : ""}" d="${p}"/>`).join("")}${g.paths.map(p => `<path class="st" d="${p}"/>`).join("")}<circle class="pen" r="9"/><g class="dots"></g></svg></div>`);
  const svg = $(".pad", r.b), st = $$(".st", svg), pen = $(".pen", svg), dots = $(".dots", svg), len = st.map(s => s.getTotalLength()); st.forEach((s, i) => { s.style.strokeDasharray = len[i] + 20; s.style.strokeDashoffset = len[i] + 20; });
  const at = (i, l) => { const q = st[i].getPointAtLength(l); pen.setAttribute("cx", q.x); pen.setAttribute("cy", q.y); st[i].style.strokeDashoffset = len[i] + 20 - (l ? l + 10 : 0); }, num = i => { const q = st[i].getPointAtLength(0), q2 = st[i].getPointAtLength(Math.min(len[i], 16)), a = Math.atan2(q2.y - q.y, q2.x - q.x) * 57.3; dots.innerHTML = `<g transform="translate(${q.x} ${q.y})"><circle r="11"/><g transform="rotate(${a})"><path d="M15 -5l9 5-9 5z"/></g><text y="5.500" text-anchor="middle">${i + 1}</text></g>`; pen.setAttribute("cx", q.x); pen.setAttribute("cy", q.y); };
  return {
    async demo() { for (let i = 0; i < st.length; i++) { num(i); await r.wait(350); fx("pen"); const T = Math.max(500, len[i] * 9), t0 = performance.now(); for (; ;) { const p = Math.min(1, (performance.now() - t0) / T); at(i, len[i] * p); if (p >= 1) break; await r.w(new Promise(q => requestAnimationFrame(q))); } dots.innerHTML = ""; } },
    child() { return r.w(new Promise(ok => { let i = 0, l = 0, on = false; num(0); const pt = e => { const m = svg.getScreenCTM().inverse(); return new DOMPoint(e.clientX, e.clientY).matrixTransform(m); }; const mv = e => { if (!on || i >= st.length) return; const p = pt(e); let best = -1, bd = 27; for (let d = 0; d <= 34; d += 3) { const L0 = Math.min(len[i], l + d), q = st[i].getPointAtLength(L0), D = Math.hypot(q.x - p.x, q.y - p.y) - d * .02; if (D < bd) { bd = D; best = L0; } } if (best > l) { l = best; at(i, l); if (l > 14) dots.innerHTML = ""; if (l >= len[i] - 5) { at(i, len[i]); fx("pick"); i++; l = 0; on = i < st.length && Math.hypot(st[i].getPointAtLength(0).x - p.x, st[i].getPointAtLength(0).y - p.y) < 14; if (i >= st.length) { pen.style.display = "none"; ok(true); } else num(i); } } }; svg.onpointerdown = e => { if (i >= st.length) return; const p = pt(e), q = st[i].getPointAtLength(l); if (Math.hypot(p.x - q.x, p.y - q.y) < 34) { on = true; try { svg.setPointerCapture(e.pointerId); } catch { } mv(e); } else { dots.classList.remove("bnc"); void dots.getBoundingClientRect(); dots.classList.add("bnc"); fx("card"); } }; svg.onpointermove = mv; svg.onpointerup = svg.onpointercancel = () => on = false; })); },
  };
}
/* adult confirmation: optional, never blocks the child */
const adultRow = () => `<div class="adr"><span>Bố mẹ:</span><button data-a="2">Đúng</button><button data-a="1">Chưa chắc</button><button data-a="0">Chưa được</button></div>`;
function adultHook(r, kind, what) { $$(".adr button", r.b).forEach(b => b.onclick = () => { fx("card"); $$(".adr button", r.b).forEach(x => x.classList.toggle("on", x === b)); if (r.quiet) return; const l = ST.l[r.code] ||= { s: [] }; (l.ad ||= {})[kind + ":" + what] = +b.dataset.a; Store.save(); }); }

/* ---------- microphone: only when a grown-up turned it on and the browser allows it ---------- */
const Mic = {
  on: false, off: false, C: window.SpeechRecognition || window.webkitSpeechRecognition, ok() { return !!(ST.set.mic && this.C && !this.off); },
  norm: t => t.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean),
  same(a, b) { if (a === b) return true; const x = DB.w[a]?.s, y = DB.w[b]?.s, p = s => s && s.map(q => q[1]).filter(Boolean).join(" "); return !!p(x) && p(x) === p(y); },
  ses(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { } },
  listen(t) { return new Promise(res => { this.ses("play-and-record"); const c = new this.C(); c.lang = "en-US"; c.maxAlternatives = 5; c.interimResults = false; this.on = true; let done = false; const end = o => { if (done) return; done = true; this.on = false; this.ses("playback"); clearTimeout(tm); try { c.abort(); } catch { } res(o); }, tm = setTimeout(() => end({ ok: false, text: "" }), t.length > 12 ? 14000 : 7000), want = this.norm(t); c.onresult = e => { const alts = [...e.results[0]].map(x => this.norm(x.transcript)); const good = alts.some(g => { if (want.length === 1) return g.some(q => this.same(q, want[0])); let i = 0; for (const q of g) if (i < want.length && this.same(q, want[i])) i++; return i >= Math.ceil(want.length * .8); }); end({ ok: good, text: (alts[0] || []).join(" ") }); }; c.onerror = e => { if (["not-allowed", "service-not-allowed", "audio-capture"].includes(e.error)) { this.off = true; end({ err: "Máy này chưa cho dùng micro ở đây. Con đọc cho bố mẹ nghe nhé." }); } else end({ ok: false, text: "" }); }; c.onend = () => end({ ok: false, text: "" }); try { c.start(); } catch { end({ err: "Chưa bật được micro. Con đọc cho bố mẹ nghe nhé." }); } }); },
};

/* ---------- films ---------- */
const seedOf = c => [...c].reduce((a, x) => a * 7 + x.charCodeAt(0), 5) % 997;
/** Play stage beats with voices, sound effects and moving subtitles. */
async function beats(r, sc, list, sub, ctl = {}) {
  for (let i = ctl.at || 0; i < list.length; i++) {
    const b = list[i]; ctl.at = i; ctl.onAt && ctl.onAt(i / list.length); const mv = sc.beat(b, fx); await r.wait(b.t ? Math.min(mv, .7) * 1000 + 250 : Math.max(mv, 1.5) * 1000);
    if (b.t) {
      const en = b.w !== "vi", pt = b.t.split(/(\{[^}]*\})/).filter(x => x.trim()); sub.innerHTML = b.v ? (b.r ? `<p class="big en">${words(b.t)}</p>` : "") + `<p class="vn ${b.r ? "" : "solo"}">${esc(b.v)}</p>` : en ? `<p class="big">${words(b.t.replace(/[{}]/g, ""))}</p>` : `<p class="vi">${esc(b.t).replace(/\{([^}]*)\}/g, "<b>$1</b>")}</p>`; const ac = en && sc.talk(b.w, true);
      try { if (!en) { if (!await r.w(A.play("v:" + b.t))) await r.wait(1200 + b.t.length * 60); } else if (/\{/.test(b.t)) for (const x of pt) { const k = x.replace(/[{}]/g, "").trim(), g = DB.gp[k.toLowerCase()]; if (g && k.length < 4) await r.ph(g); else if (A.has("w:" + k.toLowerCase())) await r.word(k.toLowerCase()); else await r.wait(300); await r.wait(180); } else { const k = [`s:${b.w || ""}:${b.t}`, `s::${b.t}`].find(k => A.has(k)); if (k) await r.sen(b.t, sub, b.w || ""); else await r.wait(1500 + b.t.length * 70); } } finally { ac && ac.el.classList.remove("talk"); }
      await r.wait(420);
    }
  }
}
async function film(r, a, solo) {
  r.phase(""); $("#model").hidden = true; r.cap(""); if (!solo) { r.set(`<div class="show"><div class="ac kE happy">${pic("clapper-board")}</div></div>`); fx("drum"); await r.P("film"); }
  for (; ;) {
    r.set(`<div class="cine"><div class="scene"></div><div class="sub"></div><div class="ctl"><button id="pp" aria-label="Tạm dừng">${ico("pause")}</button><div class="tl"><i></i></div><button id="skip" aria-label="Tua tới">${ico("next")}</button></div></div>`, "wide"); document.body.classList.add("cinema"); const sc = new Scene($(".scene", r.b), { cam: 1 }), sub = $(".sub", r.b), tl = $(".tl i", r.b), sd = seedOf(r.code), pp = $("#pp", r.b); let paused = false, skip; const S = () => new Promise(q => skip = q); pp.onclick = () => { paused = !paused; pp.innerHTML = ico(paused ? "play" : "pause"); r.b.classList.toggle("still", paused); paused ? A.ctx.suspend() : A.ctx.resume(); }; const gate = Object.create(r); gate.w = async p => { const v = await r.w(p); while (paused) await r.w(wait(120)); return v; }; gate.wait = ms => gate.w(wait(ms)); let seg = 0; const segs = []; $("#skip", r.b).onclick = () => { if (paused) pp.onclick(); jump = true; A.stop(); }; let jump = false; gate.chk = () => { r.chk(); if (jump) throw "jump"; }; const g0 = gate.w; gate.w = async p => { const v = await g0(p); if (jump) throw "jump"; return v; };
    try {
      if (a.g.length || a.l.length || a.w.length) segs.push(async () => {
        MU.play("dance", sd); sc.bg("stage"); sc.beat({ a: ["pip@14!dance", "pat@86!dance"] }); const row = [...a.l.map(([l, i, w]) => ({ t: l, i, w, k: "n:" + l.toLowerCase() })), ...a.g.map(([g, p, i, w]) => ({ t: g, i, w, k: "p:" + p }))]; let n = 0; const N = row.length + a.w.length;
        for (const x of row) { sc.beat({ a: ["L:" + x.t + "@38^1.25!dance", ...(x.i ? [x.i + "@66,55^1.15!pop"] : [])] }); fx("pop"); sub.innerHTML = `<p class="big">${esc(x.t.replace("_e", "‑e"))}</p>`; await gate.wait(260); await gate.w(A.play(x.k)); await gate.wait(200); await gate.w(A.play(x.k)); if (x.w && A.has("w:" + x.w)) { sc.talk("pip", 1); sub.innerHTML = `<p class="big">${esc(x.w)}</p>`; await gate.w(A.play("w:" + x.w)); sc.talk("pip", 0); } await gate.wait(260); sc.rm("L:" + x.t); x.i && sc.rm(x.i); tl.style.width = ++n / N * 30 + "%"; }
        for (const w of a.w) { const i = icn(w); sc.beat({ a: ["W:" + show(w) + "@50,34^1.3!pop", ...(i ? [i + "@50^1.2!dance"] : [])] }); fx("pop"); sub.innerHTML = `<p class="big">${esc(show(w))}</p>`; await gate.wait(200); await gate.w(A.play("w:" + w)); await gate.wait(330); await gate.w(A.play("w:" + w)); await gate.wait(230); sc.rm("W:" + show(w)); i && sc.rm(i); tl.style.width = ++n / N * 30 + "%"; }
        if (row.length > 1) { sc.beat({ a: row.slice(0, 5).map((x, i, q) => `L:${x.t}@${(i + 1) * 100 / (q.length + 1)}!dance`).concat("-pip", "-pat") }); fx("cheer"); burst(r.b, 24); sub.innerHTML = ""; await gate.wait(1900); }
      });
      segs.push(async () => { MU.play("film", sd); const has = a.g.length || a.w.length || a.l.length; sc.bg(a.b[0].bg || "garden"); sub.innerHTML = ""; const tt = h(`<div class="title">${pic("clapper-board")}<b>${esc(a.t)}</b></div>`); $(".scene", r.b).append(tt); try { if (!await gate.w(A.play("v:" + a.t))) await gate.wait(1400); await gate.wait(500); } finally { tt.remove(); } const ctl = { onAt: v => tl.style.width = (has ? 30 : 0) + v * (has ? 70 : 100) + "%" }; await beats(gate, sc, a.b, sub, ctl); tl.style.width = "100%"; });
      for (const s of segs) { jump = false; try { await s(); } catch (e) { if (e !== "jump") throw e; } } jump = false;
      for (const k in sc.a) sc.anim(sc.a[k], "dance"); sub.innerHTML = `<p class="big">The end</p>`; fx("cheer"); burst(r.b, 30); await wait(500); r.chk(); ST.films = [...new Set([...(ST.films || []), r.code])]; Store.save();
      const ctl = $(".ctl", r.b); ctl.innerHTML = `<button class="btn ghost" id="ag">${ico("redo")}Xem lại</button><button class="btn go" id="dn">${solo ? "Đóng" : "Xong"}${ico("next")}</button>`; const e = await r.tap([$("#ag", ctl), $("#dn", ctl)]); if (e.id === "dn") return;
    } finally { MU.stop(); sc.destroy(); document.body.classList.remove("cinema"); if (paused) A.ctx.resume(); }
  }
}
