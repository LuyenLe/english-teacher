/* Films: a poster and a name in both languages, English and Vietnamese subtitles, and a bar to go back to any line. */
const poster = F => `<div class="poster">${bgHTML((F.b && F.b[0].bg) || F.bg || "garden")}<div class="pps n${(F.ps || []).length}">${(F.ps || []).map(x => pic(x)).join("")}</div></div>`;
const filmName = F => `<b class="ten">${esc(F.en || F.t)}</b>${F.en ? `<span class="tvi">${esc(F.t)}</span>` : ""}`;
const sayName = async (r, F) => { if (F.en && A.has("s::" + F.en)) { await r.w(A.play("s::" + F.en)); await r.wait(450); } if (!await r.w(A.play("v:" + F.t))) await r.wait(1200); };
/** The screen between the lesson and the film. */
async function filmIntro(r, F, line) { r.phase(""); r.cap(""); r.set(`<div class="fint">${poster(F)}${filmName(F)}</div>`); fx("drum"); await Promise.all([r.P(line), r.wait(2600)]); }

/** solo: opened from the cinema. recap: letters and words shown before the story. dub: the child speaks one of the parts. */
async function reel(r, F, { solo, recap, dub } = {}) {
  const sd = seedOf(r.code || "K01"); r.phase(""); $("#model").hidden = true; r.cap("");
  const btn = (id, ic, t) => `<button id="${id}" aria-label="${t}">${ico(ic)}<small>${t}</small></button>`;
  r.set(`<div class="cine"><div class="scene"></div><div class="sub"></div><div class="dubb"></div><div class="seek"><div class="tl" role="slider" aria-label="Tua phim" aria-valuemin="1" tabindex="0"></div><small class="fcnt"></small></div><div class="ctl">${btn("prev", "next", "Câu trước")}${btn("rep", "redo", "Nghe lại")}${btn("pp", "pause", "Dừng")}${btn("skip", "next", "Câu sau")}</div></div>`, "wide"); document.body.classList.add("cinema");
  const sc = r.sc = new Scene($(".scene", r.b), { cam: 1 }), sub = $(".sub", r.b), tl = $(".tl", r.b), cnt = $(".fcnt", r.b), pp = $("#pp", r.b), box = $(".dubb", r.b), items = [];
  /* every step of the film is one item: it can be started on its own */
  if (recap) {
    const row = [...recap.l.map(([l, i, w]) => ({ t: l, i, w, k: "n:" + l.toLowerCase() })), ...recap.g.map(([g, p, i, w]) => ({ t: g, i, w, k: "p:" + p }))], big = t => `<p class="big">${esc(t)}</p>`;
    for (const x of row) items.push({ async run(g) { sc.beat({ a: ["L:" + x.t + "@38^1.25!dance", ...(x.i ? [x.i + "@66,55^1.15!pop"] : [])] }); fx("pop"); sub.innerHTML = big(x.t.replace("_e", "‑e")); await g.wait(260); await g.w(A.play(x.k)); await g.wait(200); await g.w(A.play(x.k)); if (x.w && A.has("w:" + x.w)) { sc.talk("pip", 1); sub.innerHTML = big(x.w); await g.w(A.play("w:" + x.w)); sc.talk("pip", 0); } await g.wait(260); sc.rm("L:" + x.t); x.i && sc.rm(x.i); } });
    for (const w of recap.w) items.push({ async run(g) { const i = icn(w); sc.beat({ a: ["W:" + show(w) + "@50,34^1.3!pop", ...(i ? [i + "@50^1.2!dance"] : [])] }); fx("pop"); sub.innerHTML = big(show(w)); await g.wait(200); await g.w(A.play("w:" + w)); await g.wait(330); await g.w(A.play("w:" + w)); await g.wait(230); sc.rm("W:" + show(w)); i && sc.rm(i); } });
    if (row.length > 1) items.push({ async run(g) { sc.beat({ a: row.slice(0, 5).map((x, i, q) => `L:${x.t}@${(i + 1) * 100 / (q.length + 1)}!dance`).concat("-pip", "-pat") }); fx("cheer"); burst(r.b, 24); sub.innerHTML = ""; await g.wait(1900); } });
  }
  const S0 = items.length;
  items.push({ st: 1, async run(g) { sub.innerHTML = ""; const tt = h(`<div class="title">${poster(F)}${filmName(F)}</div>`); $(".scene", r.b).append(tt); try { await sayName(g, F); await g.wait(500); } finally { tt.remove(); } } });
  F.b.forEach((b, j) => items.push({ st: 1, j, async run(g) {
    const mv = sc.beat(j === F.b.length - 1 ? { ...b, end: 1 } : b, fx); await g.wait(b.t ? Math.min(mv, .7) * 1000 + 250 : Math.max(mv, 1.5) * 1000); if (!b.t) return; await sayBeat(g, sc, b, sub);
    if (dub && b.w === dub) { sub.classList.add("mine"); A.mute = 1; await sayIt(g, b.t, { box, el: sub, quiet: 1, short: 1, who: b.w, start: () => sc.talk(b.w, true), stop: () => sc.talk(b.w, false) }); A.mute = 0; sub.classList.remove("mine"); fx("star"); }
    await g.wait(420);
  } }));
  const N = items.length, prep = i => { const x = items[i]; if (!x.st) { MU.play("dance", sd); sc.bg("stage"); sc.beat({ a: ["pip@14!dance", "pat@86!dance"] }); return; } MU.play("film", sd); sc.bg(F.b[0].bg || "garden"); if (x.j) sc.skip(F.b.slice(0, x.j)); };
  tl.innerHTML = items.map((x, i) => `<i class="${i === S0 && S0 ? "cut" : ""}"></i>`).join(""); tl.setAttribute("aria-valuemax", N); const seg = [...tl.children], paint = i => { seg.forEach((e, k) => { e.classList.toggle("on", k < i); e.classList.toggle("now", k === i); }); cnt.textContent = `${Math.min(i + 1, N)}/${N}`; tl.setAttribute("aria-valuenow", Math.min(i + 1, N)); };
  let i = 0, want = 0, fresh = 1, paused = false, sk, skP; const arm = () => { skP = new Promise((_, no) => sk = () => no("seek")); skP.catch(() => { }); }; arm();
  const hold = on => { paused = on; pp.innerHTML = ico(on ? "play" : "pause") + `<small>${on ? "Xem tiếp" : "Dừng"}</small>`; pp.setAttribute("aria-label", on ? "Xem tiếp" : "Dừng"); r.b.classList.toggle("still", on); on ? A.ctx?.suspend() : A.ctx?.resume(); };
  const go = n => { want = clamp(n, 0, N - 1); if (paused) hold(false); sk(); A.stop(); }, G = Object.create(r);
  G.w = async p => { const v = await r.w(Promise.race([p, skP])); while (paused) await r.w(Promise.race([wait(120), skP])); return v; }; G.wait = ms => G.w(wait(ms));
  pp.onclick = () => hold(!paused); $("#prev", r.b).onclick = () => go(i - 1); $("#rep", r.b).onclick = () => go(i >= N ? N - 1 : i); $("#skip", r.b).onclick = () => i + 1 >= N ? go(N - 1) : go(i + 1);
  let drag = null; const at = e => { const q = tl.getBoundingClientRect(); return clamp(Math.floor((e.clientX - q.left) / q.width * N), 0, N - 1); };
  tl.onpointerdown = e => { drag = at(e); try { tl.setPointerCapture(e.pointerId); } catch { } paint(drag); }; tl.onpointermove = e => { if (drag != null && at(e) !== drag) { drag = at(e); paint(drag); } }; tl.onpointerup = () => { if (drag != null) { const d = drag; drag = null; go(d); } }; tl.onpointercancel = () => { drag = null; paint(i); };
  const key = e => { if (e.key === "ArrowLeft") go(i - 1); else if (e.key === "ArrowRight" && i + 1 < N) go(i + 1); }; document.addEventListener("keydown", key);
  try {
    for (; ;) {
      try {
        while (i < N) { if (fresh || i && items[i].st !== items[i - 1].st) { prep(i); fresh = 0; } if (drag == null) paint(i); await items[i].run(G); i++; }
        paint(N); for (const k in sc.a) sc.anim(sc.a[k], "dance"); fx("cheer"); burst(r.b, 30); ST.films = [...new Set([...(ST.films || []), r.code])]; Store.save();
        sub.innerHTML = `<p class="big">The end</p><div class="endb"><button class="btn ghost" id="ag">${ico("redo")}Xem lại</button><button class="btn go" id="dn">${solo ? "Đóng" : "Xong"}${ico("next")}</button></div>`; const e = await G.w(r.tap([$("#ag", sub), $("#dn", sub)])); if (e.id === "dn") return; i = S0; fresh = 1;
      } catch (e) { if (e !== "seek") throw e; i = want; fresh = 1; A.mute = 0; box.innerHTML = ""; sub.classList.remove("mine"); arm(); }
    }
  } finally { document.removeEventListener("keydown", key); A.mute = 0; MU.stop(); sc.destroy(); r.sc = null; document.body.classList.remove("cinema"); if (paused) A.ctx?.resume(); r.b.classList.remove("still"); }
}
