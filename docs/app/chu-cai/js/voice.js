/* Listening to the learner and judging what was said, word by word.
   It knows which words a speech service wrote down. It does not measure single sounds, stress or intonation, and the screen says so. */
const VC = {
  num: { 0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 11: "eleven", 12: "twelve", 15: "fifteen", 20: "twenty", 30: "thirty", 40: "forty", 50: "fifty", 100: "hundred" },
  /* Words that sound the same. Only these count as equal; "ship" for "chip" does not. */
  same: ["to too two", "for four fore", "see sea", "ate eight", "know no", "right write", "there their", "hi high", "buy by bye", "one won", "son sun", "here hear", "meet meat", "week weak", "our hour", "red read", "blue blew", "new knew", "wear where", "wait weight", "whole hole", "piece peace", "road rode", "tail tale", "mail male", "pair pear", "flower flour", "ok okay", "mom mum", "gray grey", "favorite favourite", "color colour", "mister mr", "its it's", "your you're", "bee be", "eye i aye", "nose knows", "plane plain", "sale sail", "steak stake", "break brake", "through threw", "wood would", "or ore", "allowed aloud", "principal principle", "a uh", "till til"],
  /* Speech services write names freely. */
  names: { pip: "pep tip peep pit pippa pete", meg: "mag make mac nag", gus: "guess gas gust", rex: "wrecks rec racks", pat: "pet path pad", quill: "quail will", an: "ann anne on", lan: "lana land lan", minh: "min mean ming" },
  ex: { "i'm": "i am", "it's": "it is", "he's": "he is", "she's": "she is", "that's": "that is", "what's": "what is", "where's": "where is", "who's": "who is", "there's": "there is", "here's": "here is", "let's": "let us", "you're": "you are", "we're": "we are", "they're": "they are", "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have", "i'll": "i will", "you'll": "you will", "he'll": "he will", "she'll": "she will", "it'll": "it will", "we'll": "we will", "they'll": "they will", "i'd": "i would", "you'd": "you would", "he'd": "he would", "she'd": "she would", "we'd": "we would", "they'd": "they would", "don't": "do not", "doesn't": "does not", "didn't": "did not", "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not", "can't": "can not", "cannot": "can not", "couldn't": "could not", "won't": "will not", "wouldn't": "would not", "shouldn't": "should not", "haven't": "have not", "hasn't": "has not", "hadn't": "had not", gonna: "going to", wanna: "want to", gotta: "got to", "o'clock": "oclock" },
  /** [[token, index of the word on screen]] */
  toks(t) { const o = []; t.toLowerCase().replace(/[’‘]/g, "'").replace(/(\d)[.,:](?=\d)/g, "$1 ").split(/[\s–—-]+/).forEach(w => { w = w.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ""); if (!w) { return; } const i = o.n = (o.n ?? -1) + 1; (this.ex[w] || w.replace(/\d+/g, n => " " + (this.num[n] || n) + " ").replace(/[^a-z0-9 ]/g, "")).split(" ").filter(Boolean).forEach(x => o.push([x, i])); }); return o; },
  lev(a, b) { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const q = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = q; } } return d[b.length]; },
  eq(a, b) { return a === b || self.EQX?.(a, b) || (this.names[a] || "").split(" ").includes(b) || (this.sm ||= this.same.map(x => x.split(" "))).some(g => g.includes(a) && g.includes(b)); },
  /** Line the heard words up with the target. words: [{ok, said}] for every word on screen. */
  judge(t, heard) {
    const T = this.toks(t), G = this.toks(heard).map(x => x[0]), n = T.length, m = G.length, D = Array.from({ length: n + 1 }, (_, i) => Array(m + 1).fill(0).map((_, j) => i ? j ? 0 : i : j * .6)), sub = (a, b) => this.eq(a, b) ? 0 : .55 + .6 * this.lev(a, b) / Math.max(a.length, b.length);
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + .6, D[i - 1][j - 1] + sub(T[i - 1][0], G[j - 1]));
    const W = []; for (const [, i] of T) W[i] ||= { ok: true, said: [], want: [] }; let i = n, j = m, extra = 0; while (i || j) { if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - sub(T[i - 1][0], G[j - 1])) < 1e-9) { const w = W[T[i - 1][1]]; w.want.unshift(T[i - 1][0]); w.said.unshift(G[j - 1]); if (!this.eq(T[i - 1][0], G[j - 1])) w.ok = false; i--; j--; } else if (i && Math.abs(D[i][j] - D[i - 1][j] - 1) < 1e-9) { const w = W[T[i - 1][1]]; w.want.unshift(T[i - 1][0]); w.ok = false; i--; } else { j--; extra++; } }
    const ok = W.filter(w => w.ok).length, sc = W.length ? ok / W.length : 0; return { words: W, sc, ok, n: W.length, extra, text: heard, v: sc === 1 && extra < 2 ? 2 : sc >= .7 ? 1 : 0 };
  },
  best(t, alts) { return alts.filter(Boolean).map(a => this.judge(t, a)).sort((a, b) => b.sc - a.sc || a.extra - b.extra)[0] || null; },
  /** One plain tip about a missed word. */
  tip(w) { const a = w.want.join(" "), b = w.said.join(" "); if (!b) return "chưa nghe thấy"; if (a.startsWith(b) && a.length - b.length < 3) return `nghe thành “${b}”, thiếu âm cuối`; if (b.startsWith(a) && b.length - a.length < 3) return `nghe thành “${b}”, thừa âm cuối`; if (a[0] !== b[0] && this.lev(a, b) < 3) return `nghe thành “${b}”, xem lại âm đầu`; return `nghe thành “${b}”`; },
  LB: (self.APPMODE || "kids") === "kids" ? ["Mình thử lại nhé", "Gần đúng rồi", "Đúng rồi"] : ["Chưa đúng", "Gần đúng", "Đúng"],
  /** The result on screen: verdict, share of words, each missed word with a tip; tap a word to hear it. */
  html(t, j) { const S = t.split(/\s+/).filter(x => /[a-z0-9]/i.test(x)); return `<div class="vj v${j.v}"><b>${ico(j.v === 2 ? "ok" : j.v ? "spk" : "redo")}${this.LB[j.v]}</b><em>${Math.round(j.sc * 100)}<small>%</small></em><p>${j.words.map((w, i) => `<button class="${w.ok ? "ok" : "miss"}" data-i="${i}">${esc((S[i] || w.want.join(" ")).replace(/[.,!?]+$/, ""))}</button>`).join(" ")}</p>${j.v < 2 ? `<ul>${j.words.map((w, i) => [w, i]).filter(x => !x[0].ok).slice(0, 3).map(([w, i]) => `<li><b>${esc((S[i] || "").replace(/[.,!?]+$/, ""))}</b> ${esc(this.tip(w))}</li>`).join("")}</ul>` : ""}</div>`; },
  /** Hear single words out of the sentence's own recording. */
  /** Words that were missed: look at the mouth. */
  mouths(el, t, j) { if (typeof mouthSheet === "undefined" || j.v === 2) return; const S = t.split(/\s+/).filter(x => /[a-z0-9]/i.test(x)).map(x => x.replace(/[^A-Za-z']/g, "")), bad = j.words.map((w, i) => w.ok ? -1 : i).filter(i => i >= 0); $$("li", el).forEach((li, n) => { const w = S[bad[n]], p = w && mouthOf(w), k = w && ["w:" + w, "w:" + w.toLowerCase(), "s::" + w].find(k => A.has(k)); if (!p || !k) return; li.append(h(mouthBtn("Xem miệng"))); $(".mobtn", li).onclick = () => { A.stop(); mouthSheet(p, k, w); }; }); },
  bind(el, key) { $$("[data-i]", el).forEach(b => b.onclick = () => { b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 500); A.part(key, +b.dataset.i); }); },
  /** Listen once with the browser's recogniser. on(judgement) while speaking. Resolves a judgement, {v:-1} for silence, or {err}. */
  hear(t, on) {
    return new Promise(res => {
      const c = new Mic.C(); let best = null, done = false; Mic.ses("play-and-record"); Mic.on = true; Mic.cur = c; c.lang = "en-US"; c.interimResults = true; c.continuous = false; c.maxAlternatives = 4;
      const end = o => { if (done) return; done = true; clearTimeout(tm); Mic.on = false; Mic.ses("playback"); try { c.abort(); } catch { } res(o); }, fin = () => end(best || { v: -1, sc: 0, words: [], text: "" }), tm = setTimeout(fin, 6500 + t.length * 170);
      c.onresult = e => { const R = [...e.results], alts = [0, 1, 2, 3].map(i => R.map(x => (x[i] || x[0]).transcript).join(" ")), g = this.best(t, alts); if (g && (!best || g.sc >= best.sc)) best = g; on && best && on(best); if (best?.v === 2) setTimeout(fin, 300); else if (R.at(-1).isFinal) setTimeout(fin, 500); };
      c.onerror = e => { if (["not-allowed", "service-not-allowed", "audio-capture"].includes(e.error)) { Mic.off = true; end({ err: 1 }); } else fin(); }; c.onend = () => setTimeout(fin, 200); try { c.start(); } catch { Mic.off = true; end({ err: 1 }); }
    });
  },
  /** The phone keyboard has its own microphone key; it works where the page may not use the microphone. */
  kbHTML: () => `<div class="kb"><input type="text" lang="en" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nói tiếng Anh vào đây" placeholder="Bấm vào đây rồi bấm micro bàn phím"><button class="btn go">Chấm</button></div>`,
  kb(el, t) { const i = $("input", el), b = $("button", el); let tm; return new Promise(res => { const go = () => { clearTimeout(tm); if (i.value.trim()) { i.blur(); res(this.judge(t, i.value)); } else i.focus(); }; b.onclick = go; i.onkeydown = e => { if (e.key === "Enter") go(); }; i.oninput = () => { clearTimeout(tm); if (this.toks(i.value).length >= this.toks(t).length) tm = setTimeout(go, 1600); }; }); },
  /** The learner's turn for courses that have no speech screen of their own. key: the model recording; model(): play it. Returns the best share of words, or null when nothing was judged. */
  async turn(r, t, o) {
    const K = h(`<div class="sayb"></div>`); r.b.append(K); let best = null; r.host?.classList.add("hear");
    try {
      for (let tr = 0; tr < 4; tr++) {
        let j; K.className = "sayb";
        if (Mic.ok()) {
          K.innerHTML = `<button class="ring mic" aria-label="Bấm rồi nói">${ico("mic")}</button><button class="lnk">Bỏ qua</button><p class="turn">Bấm vào đây rồi nói</p>`; const b = $(".ring", K); if (await r.tap([b, $(".lnk", K)]) !== b) return best;
          A.stop(); await r.wait(120); K.classList.add("rec"); $(".turn", K).textContent = self.APPMODE ? "Đang nghe bạn nói..." : "Đang nghe con nói..."; b.onclick = () => { try { Mic.cur?.stop(); } catch { } }; j = await r.w(this.hear(t)); K.classList.remove("rec");
        } else { K.innerHTML = this.kbHTML() + `<button class="lnk">Bỏ qua</button>`; j = await r.w(Promise.race([this.kb(K, t), new Promise(q => $(".lnk", K).onclick = () => q(null))])); if (!j) return best; }
        if (j.err) { K.innerHTML = `<p class="turn">Ở đây chưa dùng được micro.</p>`; await r.wait(2000); return best; }
        if (j.v < 0) { K.innerHTML = `<p class="turn">Máy chưa nghe thấy gì. Nói to hơn nhé.</p>`; await r.P("sayno"); if (tr > 1) return best; continue; }
        best = Math.max(best || 0, j.sc); if (!tr) mark("mic", t, j.v === 2); K.className = "sayb res"; K.innerHTML = this.html(t, j); this.bind(K, o.key); this.mouths(K, t, j); if (j.v === 2) { fx("good"); burst(K, 10); await r.P("sayok"); return 1; }
        fx(j.v ? "star" : "wrong"); await r.P("sayno"); await o.model(); const F = h(`<div class="vja"><button class="btn sm" data-g="0">Tiếp${ico("next")}</button><button class="btn sm go" data-g="1">${ico("mic")}Nói lại</button></div>`); K.append(F); if ((await r.tap($$(".btn", F))).dataset.g === "0") return best;
      }
      return best;
    } finally { r.host?.classList.remove("hear"); K.remove(); }
  },
  can: () => Mic.ok() || !!ST.set.kb,
};
/** Play word i of a recording, a little slower. */
A.part = function (k, i) { this.stop(); const f = this.find(k); if (!f || !this.ctx) return Promise.resolve(false); const [b, [at, len, tm]] = f; if (!tm || tm[i] == null) return this.play(k); const s = this.ctx.createBufferSource(), a = Math.max(0, tm[i] - .04), e = Math.min(len + .05, (tm[i + 1] ?? len) + .05); s.buffer = b; s.playbackRate.value = .85; s.connect(this.voice); duck(1); return new Promise(res => { const me = { src: s, end() { duck(0); res(true); } }; this.cur = me; const fin = () => { if (this.cur === me) { this.cur = null; me.end(); } }; s.onended = fin; setTimeout(fin, (e - a) / .85 * 1000 + 400); s.start(0, at + a, e - a); }); };
