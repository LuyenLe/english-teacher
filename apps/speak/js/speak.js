/* Speaking course: every sentence a child builds is spoken and then acted out on stage. Order everywhere: the app shows, both do it, the child does it. */
const has = k => A.has(k), sk = (t, w = "") => [`s:${w}:${t}`, `s::${t}`].find(has), ADU = self.APPMODE === "adults"; let KID = "pip";
const mkp = (p, q) => { const t = p.replace(/\{(\d)\}/g, (_, i) => q[i - 1]).replace(/\s+/g, " ").trim().replace(/([.?!] )(\p{L})/gu, (_, a, b) => a + b.toUpperCase()); return t[0].toUpperCase() + t.slice(1); };
const enS = (l, q) => mkp(l.p, l.sl.map((s, i) => s.o[q[i]][0])), viS = (l, q) => mkp(l.pv, l.sl.map((s, i) => s.o[q[i]][1])), dirS = (l, q) => l.sl.flatMap((s, i) => s.o[q[i]][2]);
const rint = n => Math.random() * n | 0, rq = l => l.sl.map(s => rint(s.o.length)), sameq = (a, b) => a.join() === b.join();
const pc = n => RIG[n] ? `<span class="pic rg">${rig(n)}</span>` : pic(n);

/* ---------- acting out a sentence ---------- */
const HB = { automobile: -10, balloon: -10, "billed-cap": 224, "t-shirt": 115 }, HT = { red: 0, blue: 215, green: 125, yellow: 48 };
const tint = (a, h) => { const d = HT[h] - (HB[a.name] ?? 0), e = $(".pic", a.el); if (e && h) e.style.filter = `hue-rotate(${d}deg)${h === "yellow" ? " brightness(1.35) saturate(1.3)" : h === "green" ? " brightness(1.05)" : ""}`; };
async function enact(r, sc, D, L) {
  const G = {}; for (const [k, v] of D) G[k] = v; const id = v => v === "me" ? KID : v; let bg = G.b || L.bg; if (G.v === "swim" && !/pond|sea|beach/.test(bg)) bg = "pond"; sc.bg(bg); $$(".tbub", sc.el).forEach(e => e.remove()); sc.beats = 1; sc.cam && (sc.cam.s.t = 1);
  const H = sc.el.clientHeight || 300, u = v => v * sc.U / H * 100, two = G.o || G.d || G.e || G.p || G.cmp, sx = two ? 29 : 50, put = (n, o, go) => sc.put(n, o, go), an = (a, n) => a && sc.anim(a, n), w = ms => r.wait(ms); let S, O, E2, truth = null;
  const bub = n => { const e = h(`<div class="tbub">${pic(n)}</div>`); sc.el.append(e); fx("pop"); return e; };
  if (G.w === "bus") put("bus", { x: 76, s: 1.7 }, 1); else if (G.w) { put(G.w, { x: 50, y: 15, s: 1.3 }, 1); fx("rain"); }
  let qm; if (G.q) { qm = put("red-question-mark", { x: two ? 50 : 50, y: 20, s: .8 }, 1); an(qm, "dance"); fx("hmm"); }
  if (G.cmp) {
    const [a, b] = G.k.split(","), kc = D.filter(d => d[0] === "k").map(d => d[1].split(",").map(Number)), [c0, e0] = kc.length > 1 ? kc : [[+a, +b], [1, 4]], sz = v => .55 + v * .16, C = put(G.c, { x: 27, s: sz(c0[0]) }, 1); await w(350); const E = put(G.e, { x: 73, s: sz(e0[0]) }, 1); fx("pop"); await w(700); const i = G.cmp === "fast" ? 1 : 0; truth = G.cmp === "small" ? c0[0] < e0[0] : c0[i] > e0[i];
    if (G.cmp === "fast") { sc.set(C, { x: 12 }, 0); sc.set(E, { x: 12 }, 0); C.el.style.zIndex = 61; await w(500); fx("run"); const go = (q, k) => { sc.set(q, { x: 88 }, 1); if (q.mv) { q.mv.T = 3.6 - k * .27; q.mv.r = .1; } return q.mv?.T || 0; }; const t = Math.max(go(C, c0[1]), go(E, e0[1])); await w(Math.min(t, 3.4) * 1000 + 200); an(c0[1] > e0[1] ? C : E, "happy"); fx("ding"); await w(800); } else { an(C, "hop"); await w(500); an(E, "hop"); fx("boing"); await w(1000); } return { truth };
  }
  if (G.r) {
    const it = G.o || id(G.c), n = +G.n || 1, tree = /tree/.test(G.p), ps = tree ? 2.6 : G.p === "bed" || G.p === "bus" ? 2 : 1.6, ph = 19 * ps, up = G.r === "under" ? 11 : 0, px = 54, P = put(G.p, up ? { x: px, y: 89 - u(up + ph / 2), s: ps } : { x: px, s: ps }, 1); P.el.style.zIndex = 60; await w(500);
    const top = 89 - u(ph + up), y = G.r === "in" ? top + u(G.p === "bus" ? 9 : G.p === "bed" ? 13 : 1.5) : G.r === "on" ? top + u(tree ? 9 : G.p === "bed" ? 9 : -6) : 89 - u(6);
    for (let i = 0; i < n; i++) { const a = put(it + (n > 1 ? "~" + i : ""), { x: px + (i - (n - 1) / 2) * (n > 3 ? 8 : 11), y: 8, s: n > 2 ? .62 : .85 }, 1); a.el.style.zIndex = G.r === "in" ? 59 : 62; sc.set(a, { y }, 1); a.el.style.zIndex = G.r === "in" && G.p !== "bus" ? 59 : 62; fx("pop"); await w(n > 2 ? 260 : 700); if (i === n - 1) { await w(300); an(a, "hop"); } } if (G.x) await no(null); await w(700); return {};
  }
  if (G.c) { S = put(id(G.c), { x: sx, s: G.z && !G.o ? +G.z : 1 }); if (S.enter) { await w(S.enter * 1000 + 60); S.enter = 0; } else await w(350); }
  if (G.d) { E2 = put(id(G.d), { x: S && G.o ? 82 : 71 }); if (E2.enter) { await w(E2.enter * 700); E2.enter = 0; } }
  if (G.e) { E2 = put(G.e, { x: S ? 73 : 50, s: 1.15 }, 1); fx(FX[G.s] ? G.s : "pop"); if (G.f) an(E2, G.f); await w(350); } if (G.f && G.d) { an(E2, G.f); G.f === "sing" && notes(E2); fx("music"); }
  async function no(a) { const m = put("cross-mark", { x: a ? a.x : 50, y: 34, s: .85 }, 1); an(m, "pop"); fx("wrong"); a && an(a, "shake"); await w(700); }
  function notes(a) { const m = put("musical-notes", { x: a.x + 12, y: 34, s: .7 }, 1); an(m, "fly"); a.el.classList.add("talk"); setTimeout(() => a.el.classList.remove("talk"), 1900); }
  const obj = async o => { const n = +G.n || 1; for (let i = 0; i < n; i++) { const a = put(G.o + (n > 1 ? "~" + i : ""), { x: (S ? 66 : 50) + (i - (n - 1) / 2) * 15, s: (+G.z || 1) * (n > 1 ? .8 : 1.15), ...o }, 1); if (G.h) tint(a, G.h); O = a; fx("pop"); if (n > 1) await w(260); } if (G.q && !G.c) { const e = $(".pic", O.el); e.style.filter = "brightness(0) opacity(.75)"; await w(1100); e.style.filter = ""; fx("ding"); sc.rm("red-question-mark"); } await w(300); return O; };
  const V = {
    async run() { fx("run"); let t = sc.set(S, { x: 88 }, 1); if (S.mv) S.mv.T = t = t * .62; await w(t * 1000 + 80); fx("run"); t = sc.set(S, { x: sx }, 1); if (S.mv) S.mv.T = t = t * .62; await w(t * 1000 + 100); },
    async walk() { const t = sc.set(S, { x: E2 ? E2.x - 22 : 72 }, 1); await w(t * 1000 + 150); an(S, "hop"); }, async jump() { an(S, "hop"); fx("boing"); await w(850); an(S, "hop"); fx("boing"); await w(900); },
    async swim() { sc.set(S, { x: 16, y: 74 }, 0); fx("splash"); await w(sc.set(S, { x: 80, y: 74 }, 1) * 1000); fx("splash"); await w(sc.set(S, { x: 30, y: 74 }, 1) * 700); }, async fly() { an(S, "fly"); fx("whoosh"); await w(sc.set(S, { x: 70, y: 34 }, 1) * 1000); an(S, "fly"); await w(sc.set(S, { x: 24, y: 28 }, 1) * 900); if (G.x) { fx("crash"); await w(sc.set(S, { x: 40, y: null }, 1) * 600); } },
    async sing() { fx("music"); notes(S); await w(1000); fx("music"); await w(1000); }, async dance() { an(S, "dance"); fx("music"); if (G.o) await obj(); await w(1000); fx("music"); await w(900); }, async talk() { S.el.classList.add("talk"); await w(1100); S.el.classList.remove("talk"); },
    async eat() { await obj({ x: 68 }); sc.set(O, { x: S.x + 9, y: 89 - u(13), s: .75 }, 1); await w(700); for (let i = 0; i < 3; i++) { fx("crunch"); an(O, "shake"); S.el.classList.add("talk"); sc.set(O, { s: .75 - .2 * (i + 1) }, 1); await w(430); } S.el.classList.remove("talk"); sc.rm(G.o); an(S, "happy"); fx("yum"); await w(900); },
    async draw() { const c = put("crayon", { x: S.x + 16, y: 56, s: .7 }, 1), k = G.o || "framed-picture"; for (let i = 0; i < 3; i++) { fx("pen"); an(c, "shake"); await w(380); } const p = put(k, { x: 72, y: 48, s: 1.4 }, 1); p.el.classList.add("ppr"); fx("star"); an(S, "happy"); await w(1100); },
    async throw() { await obj({ x: S.x + 9, y: 60, s: .8 }); an(S, "hop"); fx("whoosh"); sc.set(O, { x: 62, y: 18 }, 1); if (O.mv) O.mv.T = .5; await w(480); sc.set(O, { x: 86, y: 84 }, 1); if (O.mv) O.mv.T = .5; await w(520); fx("plop"); an(O, "shake"); await w(700); },
    async play() { const b = put("soccer-ball", { x: S.x + 14, y: 84, s: .75 }, 1), x1 = E2 ? 58 : 82; for (let i = 0; i < 2; i++) { an(S, "hop"); fx("boing"); sc.set(b, { x: x1, y: 82 }, 1); if (b.mv) b.mv.T = .6; await w(650); if (E2) an(E2, "hop"); fx("boing"); sc.set(b, { x: S.x + 14, y: 84 }, 1); if (b.mv) b.mv.T = .6; await w(650); } an(S, "happy"); await w(500); },
    async read() { const b = put("open-book", { x: S.x + 3, y: 89 - u(9), s: .85 }, 1); b.el.style.zIndex = 70; for (let i = 0; i < 3; i++) { fx("card"); an(b, "pop"); await w(600); } an(S, "happy"); await w(500); }, async cook() { const c = put("cooking", { x: S.x + 20, y: 66, s: 1 }, 1); for (let i = 0; i < 3; i++) { fx("crunch"); an(c, "shake"); await w(480); } if (G.o) { sc.rm("cooking"); await obj({ x: 72, s: 1.3 }); fx("ding"); } an(S, "happy"); await w(800); },
    async watch() { put("clapper-board", { x: 72, y: 50, s: 1.7 }, 1); fx("drum"); an(S, "happy"); await w(1500); }, async wake() { an(S, "sleep"); fx("snore"); await w(1300); put("alarm-clock", { x: 72, s: 1 }, 1); fx("ring"); an(S, "shock"); await w(700); an(S, "happy"); await w(900); }, async use() { await obj({ x: S.x + 14, y: 62, s: .9 }); for (let i = 0; i < 3; i++) { an(O, "shake"); fx(i % 2 ? "pen" : "snap"); await w(430); } an(S, "happy"); await w(600); },
    async look() { if (G.o) await obj(G.o === "kite" ? { x: 72, y: 30 } : {}); if (O && G.o === "kite") an(O, "fly"); an(S, /ghost|lion/.test(G.o) ? "shock" : "happy"); fx(G.o === "lion" ? "roar" : "ding"); await w(1200); }, async hide() { const t = put("package", { x: S.x, s: 1.75 }, 1); t.el.style.zIndex = 90; fx("pop"); await w(600); an(S, "shock"); await w(500); an(t, "shake"); fx("rattle"); await w(900); },
  };
  if (V[G.v]) await V[G.v](); else if (G.o) { await obj(); if (S) sc.talk(id(G.c), 0); await w(400); }
  if (G.t) { bub(G.t); await w(450); } if (G.m) { const q = S || E2 || O; an(q, G.m); if (G.m === "sleep" && q.kind === "E") an(put("zzz", { x: q.x + 11, y: 89 - u(17 * (q.s || 1)), s: .6 }, 1), "bob"); fx({ happy: "good", sad: "cry", shock: "boing", mad: "stomp", sleep: "snore", wave: "pick", dance: "music", hop: "boing" }[G.m] || "pop"); await w(900); } if (G.s === "cheer") { fx("cheer"); burst(sc.el, 12); }
  if (G.x === "1") await no(S || O); if (G.x === "2" && E2) await no(E2); if (qm) sc.rm("red-question-mark"); if (!G.v && !G.m && S && !G.o && !G.t) { an(S, "happy"); await w(500); } return { truth };
}

/* ---------- listening to the child ---------- */
const NUMW = { 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten" }, ALT = { pip: "pep tip peep pit hip pippa pete", meg: "mag make mac nag", gus: "guess gas gust bus", rex: "wrecks rec racks wreck", pat: "pet path pad", chip: "ship cheap", two: "to too", to: "two too", see: "sea", eight: "ate", ate: "eight", know: "no", no: "know", right: "write", there: "their", their: "there", for: "four", four: "for", our: "are", an: "and a in", a: "the uh", the: "a", hi: "high", mom: "mum", dad: "dead", its: "it's", "it's": "its", "i'm": "im am", okay: "ok", ok: "okay", its_: "" };
const toks = t => t.toLowerCase().replace(/[’]/g, "'").replace(/o'clock/g, "oclock").replace(/\d+/g, n => NUMW[n] || n).replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
const lev = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = q; } } return d[b.length]; };
const near = (a, b) => a === b || (ALT[a] || "").split(" ").includes(b) || a.replace("'", "") === b.replace("'", "") || a.length > 3 && lev(a, b) <= (a.length > 6 ? 2 : 1);
/** Which target words were heard, in order (longest common run). */
function hits(T, g) { const n = T.length, m = g.length, D = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = near(T[i], g[j]) ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]); const o = Array(n).fill(false); let i = 0, j = 0; while (i < n && j < m) if (near(T[i], g[j]) && D[i][j] === D[i + 1][j + 1] + 1) { o[i++] = true; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; return o; }
/** Listen once; on() gets the words heard so far. Resolves {hit, text} or {err}. */
function hearIt(t, on) {
  return new Promise(res => {
    const T = toks(t), c = new Mic.C(); let best = T.map(() => false), txt = "", done = false; Mic.ses("play-and-record"); Mic.on = true; c.lang = "en-US"; c.interimResults = true; c.continuous = false; c.maxAlternatives = 4;
    const end = o => { if (done) return; done = true; clearTimeout(tm); Mic.on = false; Mic.ses("playback"); try { c.abort(); } catch { } res(o); }, tm = setTimeout(() => end({ hit: best, text: txt }), 6000 + t.length * 160);
    c.onresult = e => { const R = [...e.results], alt = i => R.map(x => (x[i] || x[0]).transcript).join(" "); for (let i = 0; i < 4; i++) { const g = alt(i), q = hits(T, toks(g)); if (q.filter(Boolean).length > best.filter(Boolean).length || !txt) { best = q.filter(Boolean).length >= best.filter(Boolean).length ? q : best; txt = g; } } on && on(best); if (best.every(Boolean)) setTimeout(() => end({ hit: best, text: txt }), 250); else if (R.at(-1).isFinal) setTimeout(() => end({ hit: best, text: txt }), 500); };
    c.onerror = e => { if (["not-allowed", "service-not-allowed", "audio-capture"].includes(e.error)) { Mic.off = true; end({ err: 1 }); } else end({ hit: best, text: txt }); }; c.onend = () => setTimeout(() => end({ hit: best, text: txt }), 200); try { c.start(); } catch { Mic.off = true; end({ err: 1 }); }
  });
}
const clipLen = (t, w) => { const k = sk(t, w), f = k && A.find(k); return f ? f[1][1] : .5 + t.length * .07; };
/** The child's turn to speak. el: the sentence on screen; box: where the button goes. Returns share of words heard, or null when nobody measured. */
async function sayIt(r, t, o = {}) {
  const box = o.box || r.b, H = r.host, who = o.who || "", w = o.el ? $$(".wd", o.el) : [], K = h(`<div class="sayb"></div>`); let foot = $(".foot", box); foot ? foot.before(K) : box.append(K); H.classList.add("hear"); const ch = $(".chat", box); if (ch) requestAnimationFrame(() => ch.scrollTop = 9e9);
  try {
    if (!Mic.ok()) {
      const d = Math.max(2300, clipLen(t, who) * 1750 + 1100); K.innerHTML = `<button class="ring" style="--d:${d}ms"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="go" cx="50" cy="50" r="45" pathLength="100"/></svg>${ico("mic")}</button><p class="turn">${o.short ? TX.now : TX.loud}</p>`; if (!o.quiet) await r.P(o.p || "say"); K.classList.add("run"); o.start && o.start(); await r.w(Promise.race([wait(d), new Promise(q => $("button", K).onclick = q)])); o.stop && o.stop(); return null;
    }
    let sc = 0, best = 0; for (let tr = 0; tr < 2; tr++) {
      K.innerHTML = `<button class="ring mic" aria-label="Bấm rồi nói">${ico("mic")}</button><button class="lnk">Bỏ qua</button><p class="turn">${TX.tap}</p>`; if (!tr && !o.quiet) r.P(o.p || "say").catch(() => { }); const b = $(".ring", K), e = await r.tap([b, $(".lnk", K)]); if (e !== b) return null; A.stop(); await r.wait(120); K.classList.add("rec"); $(".turn", K).textContent = TX.hear; o.start && o.start(); const T = toks(t), wm = w.length && toks(w.map(x => x.textContent).join(" ")).length === w.length;
      const g = await r.w(hearIt(t, q => wm && q.forEach((v, i) => w[i]?.classList.toggle("ok", v)))); o.stop && o.stop(); K.classList.remove("rec");
      if (g.err) { K.innerHTML = `<p class="turn">${TX.off}</p>`; ST.set.micno = 1; Store.save(); await r.wait(1800); K.remove(); return sayIt(r, t, { ...o, quiet: 1 }); }
      sc = g.hit.filter(Boolean).length / T.length; best = Math.max(best, sc); if (sc >= .74) { mark("say", t, !tr); if (wm) w.forEach(x => x.classList.add("ok")); K.innerHTML = `<p class="turn good">${ico("ok")}Máy nghe rõ ${Math.round(sc * T.length)} trên ${T.length} từ</p>`; await r.P("sayok"); return sc; }
      if (g.text) { K.innerHTML = `<p class="turn">Máy nghe được ${Math.round(sc * T.length)} trên ${T.length} từ</p>`; } if (tr) { if (g.text) mark("say", t, false); break; } await r.P(sc > .3 ? "saymid" : "sayno"); await speak(r, t, o.el, who); w.forEach(x => x.classList.remove("ok"));
    } return best;
  } finally { H.classList.remove("hear"); K.remove(); o.stop && o.stop(); }
}
/** Say a sentence with moving word highlight. */
async function speak(r, t, el, who = "", rate) { const ws = el ? $$(".wd", el) : [], k = sk(t, who); if (!k) { await r.wait(700 + t.length * 65); return; } await r.w(A.play(k, { rate, word: i => ws.forEach((x, j) => x.classList.toggle("on", i === j)) })); ws.forEach(x => x.classList.remove("on")); }
async function hostSay(r, t, el, who) { r.host.classList.add("talk"); try { await speak(r, t, el, who); } finally { r.host.classList.remove("talk"); } }

/* ---------- the train ---------- */
const TX = ADU ? { now: "Bạn nói đi", loud: "Bạn nói to lên", tap: "Bấm vào đây rồi nói", hear: "Đang nghe bạn nói...", off: "Ở đây chưa dùng được micro. Bạn cứ nói to, máy không chấm.", good: "Tôi nói đúng" } : { now: "Con nói nào!", loud: "Con nói to lên!", tap: "Bấm vào đây rồi nói", hear: "Đang nghe con nói...", off: "Ở đây chưa dùng được micro. Con cứ nói to nhé, máy không chấm.", good: "Con nói đúng" };
const RC = { who: "#2f7de1", do: "#e8492f", what: "#219653", where: "#8e4fd0", when: "#0f8f94", how: "#d97706", link: "#5b6b8c" };
/** Pattern as pieces: ["", text] for fixed words, [i] for slot i. */
const pcs = l => l.p.split(/(\{\d\})/).filter(x => x.trim() || /\{/.test(x)).map(x => /^\{/.test(x) ? +x[1] - 1 : x.trim());
function trainHTML(l, q, o = {}) { let first = true; return `<div class="train"><span class="loco">${pic("locomotive")}</span>${pcs(l).map(x => { if (typeof x === "string") { const c = /^[.,?!]+$/.test(x); const z = c ? `<span class="pun">${x}</span>` : `<span class="lit">${words(first ? cap1(x) : x)}</span>`; first = false; return z; } const s = l.sl[x], j = q && q[x] != null ? q[x] : null, t = j == null ? "" : s.o[j][0]; const z = `<span class="cg ${j == null ? "empty" : ""}" data-s="${x}" style="--c:${RC[s.r]}"><small>${esc(s.n)}</small><b>${j == null ? "?" : words(first ? cap1(t) : t)}</b></span>`; first = false; return z; }).join("")}</div>`; }
const cap1 = t => t[0].toUpperCase() + t.slice(1);
const stageBox = (c = "") => `<div class="scene mini ${c}"></div>`;
const bankHTML = (l, B) => `<div class="bank">${l.sl.map((s, i) => `<div class="bk1" style="--c:${RC[s.r]}">${B[i].map(j => `<button class="tl1" data-s="${i}" data-j="${j}">${esc(s.o[j][0])}</button>`).join("")}</div>`).join("")}</div>`;
const newScene = r => { r.sc?.destroy(); return r.sc = new Scene($(".scene", r.b)); };
const choice = (l, q, n) => l.sl.map((s, i) => { const o = shuffle(s.o.map((_, j) => j).filter(j => j !== q[i])).slice(0, n - 1); return shuffle([q[i], ...o]); });
/** n different sentences. */
const several = (l, n) => { const o = []; let g = 0; while (o.length < n && g++ < 200) { const q = rq(l); if (!o.some(x => sameq(x, q)) && (g > 60 || !o.length || q.every((v, i) => l.sl[i].o.length < 3 || v !== o.at(-1)[i]))) o.push(q); } return o; };
const setCar = (r, l, i, j) => { const c = $(`.cg[data-s="${i}"]`, r.b), f = pcs(l)[0] === i, t = l.sl[i].o[j][0]; c.classList.remove("empty"); $("b", c).innerHTML = words(f ? cap1(t) : t); c.classList.remove("in"); void c.offsetWidth; c.classList.add("in"); };

/* ---------- activities ---------- */
Object.assign(ACT, {
  /** New words: hear, repeat, then find them by ear. */
  async words(r) {
    const W0 = r.L.w; await r.P("words"); for (let i = 0; i < W0.length; i++) { const [t, v, p] = W0[i]; r.phase("demo"); r.set(`<div class="wcard"><button class="wpic">${pc(p)}</button><div class="en">${words(t)}</div><p class="vn">${esc(v)}</p></div><div class="dots">${W0.map((_, j) => `<i class="${j <= i ? "on" : ""}"></i>`).join("")}</div>`); fx("pop"); await r.wait(350); await hostSay(r, t, $(".en", r.b)); await r.wait(350); await hostSay(r, t, $(".en", r.b)); r.phase("tog"); $(".wpic", r.b).classList.add("bnc"); await sayIt(r, t, { short: 1, quiet: i > 0, nomic: 1, el: $(".en", r.b) }); fx("star"); }
    r.phase("you"); await r.P("pick"); const pool = shuffle(W0.map((_, i) => i)).slice(0, 5); for (const i of pool) { const o = shuffle([i, ...shuffle(W0.map((_, j) => j).filter(j => W0[j][2] !== W0[i][2])).slice(0, 3)]); r.set(`<button class="spk">${ico("spk")}</button><div class="grid g2w">${o.map(j => `<button class="card" data-j="${j}">${pc(W0[j][2])}</button>`).join("")}</div>`); const say = () => hostSay(r, W0[i][0]); $(".spk", r.b).onclick = () => { if (!A.cur) say().catch(() => { }); }; await say(); const ok = await r.choose($$(".card", r.b), e => +e.dataset.j === i, { again: say }); mark("lis", W0[i][0], ok); r.set(`<div class="wcard"><span class="wpic">${pc(W0[i][2])}</span><div class="en">${words(W0[i][0])}</div></div>`); fx("good"); await hostSay(r, W0[i][0], $(".en", r.b)); await r.wait(250); }
    await r.yay(1);
  },
  /** The pattern as a train: watch one being built, build one together, then build from what you see on stage. */
  async frame(r) {
    const l = r.L, Q = [l.sl.map(() => 0), ...several(l, 6).filter(q => q.some(v => v))].slice(0, 4); await r.P("frame");
    for (let n = 0; n < Q.length; n++) for (let again = false; ; again = true) {
      const q = Q[n], md = again ? 0 : n, t = enS(l, q), B = choice(l, q, md === 0 ? 1 : 2); r.phase(["demo", "tog", "you", "you"][md]);
      try {
        r.set(stageBox() + trainHTML(l) + bankHTML(l, B) + `<p class="vn">${esc(viS(l, q))}</p>`); const sc = newScene(r), vn = $(".vn", r.b), tl = (i, j) => $(`.tl1[data-s="${i}"][data-j="${j}"]`, r.b); sc.bg(l.bg); vn.style.visibility = "hidden";
        if (md === 0) { vn.style.visibility = ""; await hostSay(r, t); for (let i = 0; i < q.length; i++) { const e = tl(i, q[i]); await r.hand(e); setCar(r, l, i, q[i]); e.classList.add("used"); fx("snap"); await r.wait(300); } r.unhand(); }
        else { if (md === 1) { await r.P("framet"); vn.style.visibility = ""; await hostSay(r, t); } else { if (n === 2) await r.P("framey"); await enact(r, sc, dirS(l, q), l); vn.style.visibility = ""; }
          let miss = 0; for (let i = 0; i < q.length; i++) { const els = $$(`.tl1[data-s="${i}"]`, r.b); els[0].parentNode.classList.add("now"); if (md === 1) tl(i, q[i]).classList.add("glow"); for (; ;) { const e = await r.tap(els.filter(x => !x.classList.contains("no"))); if (+e.dataset.j === q[i]) { setCar(r, l, i, q[i]); e.classList.remove("glow"); e.classList.add("used"); fx("snap"); break; } miss++; e.classList.add("no"); fx("wrong"); r.mood("shock"); if (miss > 1) tl(i, q[i]).classList.add("glow"); } els[0].parentNode.classList.remove("now"); } if (md > 1) mark("bld", t, !miss); }
        fx("train"); $(".train", r.b).classList.add("go"); $(".bank", r.b).classList.add("hid"); await r.wait(300); if (md < 2) await hostSay(r, t, $(".train", r.b)); if (md < 2) await enact(r, sc, dirS(l, q), l);
        if (md) { await sayIt(r, t, { el: $(".train", r.b), quiet: n > 1 }); await hostSay(r, t, $(".train", r.b)); await r.yay(); } else await hostSay(r, t, $(".train", r.b)); break;
      } catch (e) { if (e === REDO && !r.dead) { r.arm(); continue; } throw e; }
    }
  },
  /** One sentence grows, step by step; at the end the words vanish and the child says it from memory. */
  async grow(r) {
    const l = r.L, g = l.gr; r.phase("demo"); await r.P("grow"); let prev = []; for (let i = 0; i < g.length; i++) {
      const T = g[i].split(" "), k = T.map(x => x.toLowerCase().replace(/[^a-z']/g, "")), keep = hits(k, prev); r.phase(i ? "tog" : "demo"); r.set(`<div class="lvl">${g.map((_, j) => `<i class="${j <= i ? "on" : ""}"></i>`).join("")}</div><div class="wtr ${T.length > 9 ? "sm" : ""}">${T.map((x, j) => `<span class="wd wg ${keep[j] && i ? "" : "nw"}" style="--i:${j}">${esc(x)}</span>`).join(" ")}</div>${i === g.length - 1 ? `<p class="vn">${esc(l.grv)}</p>` : ""}`); prev = k; fx(i ? "whoosh" : "pop"); await r.wait(500); await hostSay(r, g[i], $(".wtr", r.b)); await r.wait(200); await sayIt(r, g[i], { el: $(".wtr", r.b), quiet: i > 0, short: 1 }); fx("star"); await r.wait(150);
    }
    const t = g.at(-1); r.phase("you"); await r.P("growy"); $$(".wg", r.b).forEach((x, i) => setTimeout(() => x.classList.add("gone"), i * 70)); await sayIt(r, t, { quiet: 1 }); $$(".wg", r.b).forEach(x => x.classList.remove("gone")); await r.P("check"); await hostSay(r, t, $(".wtr", r.b)); await r.yay(1);
  },
  /** One wagon changes; say the new sentence at once. */
  async swap(r) {
    const l = r.L; let q = l.rc[0].slice(); r.set(stageBox() + trainHTML(l, q) + `<p class="vn"></p>`); let sc = newScene(r); sc.bg(l.bg); await r.P("swap"); r.phase("demo"); await hostSay(r, enS(l, q), $(".train", r.b)); let last = -1; const can = l.sl.map((s, i) => i).filter(i => l.sl[i].o.length > 1);
    for (let n = 0; n < 5; n++) { const i = can.filter(x => x !== last || can.length < 2)[rint(can.length - (can.length > 1 && last >= 0 ? 1 : 0))], s = l.sl[i]; last = i; let j; do j = rint(s.o.length); while (j === q[i]); q = q.slice(); q[i] = j; r.phase(n === 0 ? "demo" : n === 1 ? "tog" : "you"); const c = $(`.cg[data-s="${i}"]`, r.b); $$(".cg", r.b).forEach(x => x.classList.toggle("hot", x === c)); for (let z = 0; z < 7; z++) { setCar(r, l, i, z === 6 ? j : (j + z + 1) % s.o.length); fx("card"); await r.wait(70 + z * 18); } fx("ding"); const t = enS(l, q), T = $(".train", r.b); $(".vn", r.b).textContent = viS(l, q);
      if (n < 2) { await hostSay(r, t, T); if (n) await sayIt(r, t, { el: T }); } else { if (n === 2) await r.P("swapy"); await sayIt(r, t, { el: T, quiet: 1 }); await hostSay(r, t, T); } await enact(r, sc, dirS(l, q), l); if (n > 1) await r.yay(); }
  },
  /** Rule first, right sentence first; then which friend says it right? */
  async ear(r) {
    const [ok, no, why] = r.L.ear, o = shuffle([[ok, 1], [no, 0]]), F = ["gus", "meg"]; r.phase("demo"); r.set(`<div class="rule">${esc(why).replace(/\{([^}]*)\}/g, "<b>$1</b>")}</div><div class="bigs">${words(ok)}</div>`); await r.P("ear"); await r.vi(why); await hostSay(r, ok, $(".bigs", r.b)); await r.wait(300); r.phase("you");
    r.set(`<div class="duo">${o.map(([t], i) => `<button class="frd" data-i="${i}"><span class="ac kR">${rig(F[i])}</span><span class="say"><i></i><i></i><i></i></span></button>`).join("")}</div>`); const B = $$(".frd", r.b), one = async i => { const c = $(".ac", B[i]); c.classList.add("talk"); B[i].classList.add("on"); await speak(r, o[i][0]); c.classList.remove("talk"); B[i].classList.remove("on"); await r.wait(300); }, both = async () => { await one(0); await one(1); }; await both(); await r.P("eary"); const g = await r.choose(B, e => o[+e.dataset.i][1] === 1, { again: both }); mark("ear", ok, g); B.forEach((b, i) => { $(".say", b).outerHTML = `<span class="ful">${words(o[i][0])}</span>`; }); const w = B[o.findIndex(x => x[1])]; $(".ac", w).classList.add("happy"); await r.yay(); await hostSay(r, ok, $(".ful", w)); await sayIt(r, ok, { el: $(".ful", w), quiet: 1 });
  },
  /** The child's own theatre: any choice of wagons becomes a sentence, a voice and a scene. */
  async theater(r, a) {
    const l = a.L || r.L; let q = l.rc[1].slice(), shows = 0; const B = l.sl.map(s => s.o.map((_, i) => i)); r.set(stageBox("tall") + trainHTML(l, q) + `<div class="bank all">${l.sl.map((s, i) => `<div class="bk1" style="--c:${RC[s.r]}">${B[i].map(j => `<button class="tl1 ${q[i] === j ? "sel" : ""}" data-s="${i}" data-j="${j}">${esc(s.o[j][0])}</button>`).join("")}</div>`).join("")}</div><p class="vn"></p><div class="foot"><button class="btn sm" id="rnd">${pic("game-die")}</button><button class="btn go" id="act">Diễn${ico("play")}</button><button class="btn sm" id="ok" ${a.free ? "" : "hidden"}>Xong</button></div>`, "th"); const sc = newScene(r); sc.bg(l.bg); const T = $(".train", r.b), vn = $(".vn", r.b);
    const sel = (i, j) => { q[i] = j; $$(`.tl1[data-s="${i}"]`, r.b).forEach(x => x.classList.toggle("sel", +x.dataset.j === j)); setCar(r, l, i, j); vn.textContent = viS(l, q); }; vn.textContent = viS(l, q); r.phase("demo"); if (!a.free) await r.P("stage"); await r.hand($("#act", r.b)); r.unhand(); await hostSay(r, enS(l, q), T); await enact(r, sc, dirS(l, q), l); r.phase("you"); if (!a.free) await r.P("stagey");
    for (; ;) { const e = await r.tap([...$$(".tl1", r.b), $("#rnd", r.b), $("#act", r.b), $("#ok", r.b)]); if (e.id === "ok") { r.phase(""); return; } if (e.id === "rnd") { for (let i = 0; i < q.length; i++) { sel(i, rint(l.sl[i].o.length)); fx("card"); await r.wait(130); } continue; } if (e.id !== "act") { sel(+e.dataset.s, +e.dataset.j); fx("snap"); continue; }
      const t = enS(l, q); r.b.classList.add("lock"); T.classList.add("go"); fx("train"); await hostSay(r, t, T); const o = await enact(r, sc, dirS(l, q), l); T.classList.remove("go"); if (o.truth != null) await r.P(o.truth ? "true" : "false"); await sayIt(r, t, { el: T, p: "stages", quiet: shows > 1 }); T.querySelectorAll(".ok").forEach(x => x.classList.remove("ok")); r.b.classList.remove("lock"); shows++; ST.acted = (ST.acted || 0) + 1; Store.save(); if (shows === 3) { $("#ok", r.b).hidden = false; await r.yay(1); } }
  },
  /** A short conversation: listen, repeat your part, then answer alone. */
  async talk(r) {
    const l = r.L, K = l.talk, other = K.find(x => x[0] !== "me")[0]; for (let pass = ADU ? 1 : 0; pass < 3; pass++) {
      r.phase(["demo", "tog", "you"][pass]); r.set(`<div class="scene mini tk"></div><div class="chat"></div>`); const sc = newScene(r); sc.beat({ bg: l.tbg, a: [KID + "@28", other + "@72"] }); const C = $(".chat", r.b); await r.P(["talk", "talkt", "talky"][pass]);
      for (const [w, t, v] of K) {
        const me = w === "me", who = me ? KID : w; const e = h(`<div class="msg ${me ? "me" : ""}"><div class="en">${words(t)}</div><p class="vn">${esc(v)}</p></div>`); C.append(e); C.scrollTop = 9e9; fx("pop"); const act = async f => { const a = sc.talk(who, true); try { await f(); } finally { sc.talk(who, false); } };
        if (!me || pass < 2) { await act(() => speak(r, t, e, who)); if (!me) { await r.wait(250); continue; } if (!pass) { await r.wait(300); continue; } }
        const say = () => sayIt(r, t, { el: e, quiet: 1, who, short: 1, start: () => sc.talk(who, true), stop: () => sc.talk(who, false) });
        if (pass === 1) { await say(); continue; } e.classList.add("hint"); const g = h(`<button class="btn sm hb">${pic("light-bulb")}Gợi ý</button>`); e.append(g); g.onclick = () => { e.classList.remove("hint"); g.remove(); if (!A.cur && !Mic.on) speak(r, t, e, who).catch(() => { }); }; await say(); e.classList.remove("hint"); g.remove(); await act(() => speak(r, t, e, who)); fx("star"); await r.wait(200);
      }
      for (const k in sc.a) sc.anim(sc.a[k], "happy"); await r.wait(700);
    } await r.yay(1);
  },
  /** Hear a question about the scene, choose the answer, say it. */
  async qa(r) {
    const l = r.L; await r.P("qa"); for (let n = 0; n < l.qa.length; n++) { const [q, qv, d, ...an] = l.qa[n]; r.phase(n ? "you" : "demo"); r.set(stageBox() + `<div class="qq"><div class="en">${words(q)}</div><p class="vn">${esc(qv)}</p></div><div class="ans">${shuffle(an).map(t => `<button class="opt en" data-t="${esc(t)}">${words(t)}</button>`).join("")}</div>`); const sc = newScene(r), O = $$(".opt", r.b), right = O.find(e => e.dataset.t === an[0]); const ask = () => hostSay(r, q, $(".qq", r.b), "quill"); await enact(r, sc, d, l); await ask(); if (!n) { await r.hand(right); right.classList.add("yes"); r.unhand(); } else { const ok = await r.choose(O, right, { again: ask }); mark("qa", q, ok); fx("good"); } O.forEach(e => e !== right && e.classList.add("fade")); await hostSay(r, an[0], right); r.phase(n ? "you" : "tog"); await sayIt(r, an[0], { el: right, quiet: n > 0 }); await r.yay(); }
  },
  /** See the scene, say the whole sentence, then hear the model. a.it: [[lesson, index]] */
  async recall(r, a) {
    const it = a.it || r.L.rc.map((_, i) => [r.L, i]).concat([[r.L, r.L.rc.length]]); await r.P(a.warm ? "warm" : "recall"); let n = 0; for (const [l, i] of it) {
      const long = i >= l.rc.length, q = l.rc[i], t = long ? l.gr.at(-1) : enS(l, q), v = long ? l.grv : viS(l, q); r.phase("you"); r.set((long ? `<div class="big3">${rig(KID)}</div>` : stageBox()) + `<div class="cue"><p class="vn">${esc(v)}</p><div class="en hidw">${words(t)}</div></div>`); const E = $(".en", r.b); if (!long) await enact(r, newScene(r), dirS(l, q), l); const s = await sayIt(r, t, { quiet: n > 0 && !Mic.ok(), el: E }); E.classList.remove("hidw"); fx("pick"); if (!n) await r.P("check"); await hostSay(r, t, E); let g = s;
      if (s == null) { const F = h(`<div class="foot rate"><button class="btn" data-g="0">Chưa nhớ</button><button class="btn" data-g="1">Gần đúng</button><button class="btn go" data-g="2">${TX.good}</button></div>`); r.b.append(F); const e = await r.tap($$(".btn", F)); g = +e.dataset.g; } else g = s >= .74 ? 2 : s > .4 ? 1 : 0; sched(l.id + ":" + i, g); mark("rec", t, g === 2); if (g === 2) await r.yay(); else { await sayIt(r, t, { el: E, quiet: 1, short: 1 }); fx("star"); } n++;
    }
  },
  async kfilm(r, a) { if (!a.solo) await r.P(a.dub ? "dub" : "filmin"); await playFilm(r, r.L.film, a); },
});
/* spaced review of single sentences */
const GAP = [1, 3, 7, 16, 35]; function sched(k, g) { const S = ST.sr ||= {}, o = S[k] ||= { b: -1 }; if (CUR?.quiet) return; o.b = g === 2 ? Math.min(4, o.b + 1) : g === 1 ? Math.max(0, o.b) : 0; o.d = addDays(today(), GAP[o.b]); Store.save(); }

/* ---------- films, and dubbing them ---------- */
async function playFilm(r, F, { dub, solo } = {}) {
  r.phase(""); $("#model").hidden = true; const sd = seedOf(r.code || "K01");
  for (; ;) {
    r.set(`<div class="cine"><div class="scene"></div><div class="sub"></div><div class="dubb"></div><div class="ctl"><button id="pp" aria-label="Tạm dừng">${ico("pause")}</button><div class="tl"><i></i></div><button id="skip" aria-label="Bỏ qua">${ico("next")}</button></div></div>`, "wide"); document.body.classList.add("cinema"); const sc = r.sc = new Scene($(".scene", r.b), { cam: 1 }), sub = $(".sub", r.b), tl = $(".tl i", r.b), box = $(".dubb", r.b), pp = $("#pp", r.b); let paused = false, skip = false;
    pp.onclick = () => { paused = !paused; pp.innerHTML = ico(paused ? "play" : "pause"); r.b.classList.toggle("still", paused); paused ? A.ctx.suspend() : A.ctx.resume(); }; $("#skip", r.b).onclick = () => { if (paused) pp.onclick(); skip = true; A.stop(); };
    const G = Object.create(r); G.w = async p => { const v = await r.w(p); while (paused) await r.w(wait(120)); if (skip) throw "skip"; return v; }; G.wait = ms => G.w(wait(ms));
    try {
      MU.play("film", sd); sc.bg(F.b[0].bg || "garden"); const tt = h(`<div class="title">${pic("clapper-board")}<b>${esc(F.t)}</b></div>`); $(".scene", r.b).append(tt); try { if (!await G.w(A.play("v:" + F.t))) await G.wait(1200); await G.wait(400); } finally { tt.remove(); }
      for (let i = 0; i < F.b.length; i++) {
        const b = F.b[i]; tl.style.width = i / F.b.length * 100 + "%"; const mv = sc.beat(b, fx); await G.wait(b.t ? Math.min(mv, .7) * 1000 + 250 : Math.max(mv, 1.5) * 1000); if (!b.t) continue; const en = b.w !== "vi"; sub.innerHTML = en ? `<p class="big en">${words(b.t)}</p><p class="vn">${esc(b.v)}</p>` : `<p class="vi">${esc(b.t)}</p>`;
        const mine = dub && b.w === F.by; if (en) sc.talk(b.w, true); try { if (!en) { if (!await G.w(A.play("v:" + b.t))) await G.wait(1200 + b.t.length * 60); } else await speak(G, b.t, sub, b.w); } finally { en && sc.talk(b.w, false); }
        if (mine) { sub.classList.add("mine"); A.mute = 1; await sayIt(G, b.t, { box, el: sub, quiet: 1, short: 1, who: b.w, start: () => sc.talk(b.w, true), stop: () => sc.talk(b.w, false) }); A.mute = 0; sub.classList.remove("mine"); fx("star"); } await G.wait(430);
      }
    } catch (e) { if (e !== "skip") throw e; } finally { A.mute = 0; box.innerHTML = ""; }
    try { tl.style.width = "100%"; for (const k in sc.a) sc.anim(sc.a[k], "dance"); sub.innerHTML = `<p class="big">The end</p>`; fx("cheer"); burst(r.b, 26); ST.films = [...new Set([...(ST.films || []), r.code])]; Store.save(); await r.wait(500); const ctl = $(".ctl", r.b); ctl.innerHTML = `<button class="btn ghost" id="ag">${ico("redo")}Xem lại</button><button class="btn go" id="dn">${solo ? "Đóng" : "Tiếp"}${ico("next")}</button>`; const e = await r.tap([$("#ag", ctl), $("#dn", ctl)]); if (e.id === "dn") return; } finally { MU.stop(); sc.destroy(); r.sc = null; document.body.classList.remove("cinema"); if (paused) A.ctx.resume(); }
  }
}
