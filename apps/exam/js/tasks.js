/* One question on screen: what it needs (passage, recording, chart, picture), the options, the check and the explanation. */
ICO.clk = '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2.500h6"/>';
const LET = ["A", "B", "C", "D"], TF = { True: "True: bài nói giống vậy", False: "False: bài nói ngược lại", "Not Given": "Not Given: bài không nói tới" };
const kind = o => o.k === "F" ? "typ" : "IH".includes(o.k) || o.m && "LM".includes(o.m.k) ? "lis" : o.m ? "rea" : "gra";
const KN = { gra: "Ngữ pháp và từ vựng", rea: "Đọc hiểu, điền đoạn", lis: "Nghe hiểu", typ: "Tự viết đáp án" };
const gapH = s => esc(s).replace(/_{3,}/g, '<u class="hol"></u>');
/** Mark the clue: its pieces are parted by " ... ". */
const mk = (s, clue) => { let t = gapH(s); if (clue) for (const c of clue.split("...").map(x => gapH(x.trim())).filter(Boolean)) if (t.includes(c)) t = t.replace(c, `<mark>${c}</mark>`); return t; };

/* ---------- charts ---------- */
function chartH(c) {
  const W = 340, H = 210, L = 34, B = 24, T = 24, all = c.s.flatMap(s => s[1]), top = Math.ceil(Math.max(...all) / 20) * 20, y = v => T + (H - T - B) * (1 - v / top), n = c.x.length, grid = [0, .25, .5, .75, 1].map(k => k * top);
  let g = grid.map(v => `<line x1="${L}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("");
  if (c.c === "line") { const x = i => L + 18 + i * (W - L - 48) / (n - 1); g += c.x.map((t, i) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(t)}</text>`).join("") + c.s.map(([nm, v], k) => `<path class="ln s${k + 1}" d="M${v.map((q, i) => `${x(i)} ${y(q)}`).join("L")}"/>` + v.map((q, i) => `<circle class="dt s${k + 1}" cx="${x(i)}" cy="${y(q)}" r="4.500"><title>${esc(nm)}, ${esc(c.x[i])}: ${q}</title></circle><text class="vl" x="${x(i)}" y="${y(q) + (q >= Math.max(...c.s.map(z => z[1][i])) ? -9 : 17)}" text-anchor="middle">${q}</text>`).join("")).join(""); }
  else { const w = (W - L - 6) / n, bw = Math.min(26, w / c.s.length - 6); g += c.x.map((t, i) => { const x0 = L + i * w + w / 2 - (bw * c.s.length + 2 * (c.s.length - 1)) / 2; return `<text x="${L + i * w + w / 2}" y="${H - 6}" text-anchor="middle">${esc(t)}</text>` + c.s.map(([nm, v], k) => { const X = x0 + k * (bw + 2), Y = y(v[i]), b = y(0); return `<path class="br s${k + 1}" d="M${X} ${b}V${Y + 4}q0-4 4-4h${bw - 8}q4 0 4 4V${b}z"><title>${esc(nm)}, ${esc(t)}: ${v[i]}</title></path><text class="vl" x="${X + bw / 2}" y="${Y - 5}" text-anchor="middle">${v[i]}</text>`; }).join(""); }).join(""); }
  return `<figure class="cht"><figcaption>${esc(c.t)}</figcaption><p class="lgd">${c.s.map(([nm], k) => `<span><i class="s${k + 1}"></i>${esc(nm)}</span>`).join("")}</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.t + ". " + c.s.map(([nm, v]) => nm + ": " + v.map((q, i) => c.x[i] + " " + q).join(", ")).join(". "))}">${g}</svg></figure>`;
}

/* ---------- what the question is about ---------- */
const lines = t => t.split(/ {3,}/).map(x => x.trim()).filter(Boolean);
function stimH(m, o = {}) {
  if (!m) return ""; if (m.k === "C") return chartH(m);
  if (m.k === "A") return `<section class="psg" tabindex="0"><h3>${esc(m.t)}</h3>${m.x.map(p => lines(p).map(l => `<p class="${/^[a-e]\. /.test(l) ? "li" : ""}">${mk(l, o.clue).replace(/\((\d)\)/g, '<b class="gn">($1)</b>')}</p>`).join("")).join("<hr>")}</section>`;
  return `<section class="ls ${o.open ? "op" : ""}"><button class="btn lsb">${ico("spk")}<span>${o.label || (m.k === "L" ? "Nghe hội thoại" : "Nghe bài nói")}</span></button><div class="tr">${m.x.map(([w, t]) => `<p>${m.k === "L" ? `<b>${NM[w] || w}:</b> ` : ""}<span class="en">${o.clue ? mk(t, o.clue) : words(t)}</span></p>`).join("")}</div></section>`;
}
const NM = { emma: "Nữ", tom: "Nam", jack: "Nam", sara: "Nữ", nora: "Nữ", david: "Nam", mia: "Nữ", ben: "Nam", grace: "Nữ", minh: "Nam" };
const scenH = ps => `<div class="ph"><div>${ps.map(p => pic(p)).join("")}</div></div>`;
/** Play a dialogue or talk line by line. */
async function playStim(r, m, el, rate) { el?.classList.add("on"); const P = el ? $$(".tr p", el) : []; try { for (let i = 0; i < m.x.length; i++) { const [w, t] = m.x[i]; P[i]?.classList.add("now"); await speak(r, t, P[i] && !$("mark", P[i]) ? $(".en", P[i]) : null, w, rate); P[i]?.classList.remove("now"); await r.wait(m.k === "L" ? 320 : 130); } } finally { el?.classList.remove("on"); P.forEach(p => p.classList.remove("now")); } }

/* ---------- options ---------- */
const optList = (o, mix = true) => { const n = o.o.map((_, i) => i); return o.od || (mix && !o.o.every(x => /^\(?khôn|^\d/.test(x)) ? shuffle(n) : o.o.every(x => /^\$?[\d:.]+/.test(x)) ? n.sort((a, b) => o.o[a].localeCompare(o.o[b], "en", { numeric: true })) : n); };
const heardOnly = o => o.k === "H" || o.k === "I";
const optsH = (o, L, open) => `<div class="qo ${o.k === "Q" || o.k === "G" ? !TF[o.o[0]] && L.every(i => o.o[i].length < 14) ? "two" : "" : ""} ${heardOnly(o) && !open ? "hid" : ""}">${L.map((i, k) => `<button class="opt" data-i="${i}"><i>${LET[k]}</i><span>${esc(TF[o.o[i]] || o.o[i])}</span></button>`).join("")}</div>`;
const qH = (o, clue) => heardOnly(o) ? `${o.k === "I" ? scenH(o.p) : ""}<div class="qt hq"><button class="btn lsb">${ico("spk")}<span>${o.k === "I" ? "Nghe bốn câu" : "Nghe câu hỏi"}</span></button><p class="en" hidden>${o.k === "H" ? words(o.q) : ""}</p></div>` : `<div class="qt"><p>${mk(o.q, clue).replace(/\(([A-D])\) /g, '<b class="gn">($1)</b> ').replace(" → ", '<br><span class="ar">→</span> ')}</p></div>`;
/** Question and choices spoken one after another, the way the test does it. */
async function playItem(r, o, L) { const w = o.v; if (o.k === "H") { await speak(r, o.q, null, w[0]); await r.wait(350); } const B = $$(".qo .opt", r.b); for (let k = 0; k < L.length; k++) { B[k]?.classList.add("sp"); await speak(r, o.o[L[k]], null, w[1] || w[0]); B[k]?.classList.remove("sp"); await r.wait(280); } }
const norm = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[£$€.,!?;:"]/g, "").replace(/\s+/g, " ").trim();
const okF = (o, v) => { const a = norm(v), S = o.a.map(norm); return S.includes(a) || S.includes(a.replace(/^(the|a|an) /, "")); };
const whyH = (o, good) => `<div class="why ${good ? "g" : "b"}"><b>${ico(good ? "ok" : "eye")}${good ? "Đúng" : `Đáp án: ${esc(o.k === "F" ? o.a[0] : o.o[0])}`}</b><p>${esc(o.w || (o.st || []).join(" "))}</p></div>`;

/** Show the item and let the learner answer. Resolves true when the first try was right. o.model: worked example, step by step. */
async function askItem(r, it, o = {}) {
  r.it = it; const L = it.o ? optList(it) : [], m = it.m, demo = o.model; r.set(`${stimH(m, { clue: demo && it.c, open: 0 })}${qH(it, demo && it.c)}${it.k === "F" ? `<form class="fill" onsubmit="return false"><input type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Câu trả lời của bạn" placeholder="Viết phần còn thiếu"><button class="btn go">Kiểm tra</button></form>` : optsH(it, L)}<div class="fb"></div>`, "scroll qb");
  const ls = $(".ls", r.b), fb = $(".fb", r.b), down = () => requestAnimationFrame(() => r.b.scrollTo({ top: 9e9, behavior: "smooth" })), LB = $(".lsb", ls || r.b);
  const hear = m && "LM".includes(m.k) ? () => playStim(r, m, ls) : heardOnly(it) ? () => playItem(r, it, L) : null; let done = null;
  if (LB && hear) LB.onclick = () => { A.stop(); done = hear().catch(() => { }); };
  $$(".qt .en,.psg p", r.b).length; if (o.first && !demo) await r.P(m?.k === "A" ? "passage" : m?.k === "C" ? "chart" : it.k === "I" ? "picture" : hear ? "listen" : it.k === "F" ? "type" : "");
  if (demo) {
    r.phase("demo"); r.b.classList.remove("lock"); await r.P("guide"); if (hear) await hear(); const S = h(`<ol class="stps"></ol>`); fb.append(S);
    for (let i = 0; i < it.st.length; i++) { S.append(h(`<li>${esc(it.st[i])}</li>`)); fx("card"); down(); await r.next(i < it.st.length - 1 ? "Bước tiếp" : "Xem đáp án"); }
    if (heardOnly(it)) { $(".qo", r.b).classList.remove("hid"); const e = $(".hq .en", r.b); if (e && it.k === "H") e.hidden = false; } ls?.classList.add("op"); const R = $$(".opt", r.b).find(e => e.dataset.i === "0"); await r.hand(R); r.unhand(); R.classList.add("yes"); $$(".opt", r.b).forEach(e => e !== R && e.classList.add("fade")); await r.P("guide2"); if (it.say) await hostSay(r, it.say); else if (heardOnly(it)) await speak(r, it.o[0], null, it.v.at(-1)); await r.next("Tiếp"); return true;
  }
  let good;
  if (it.k === "F") {
    const I = $("input", r.b), F = $("form", r.b); good = null; if (matchMedia("(hover:hover)").matches) I.focus();
    for (let t = 0; ; t++) { await r.w(new Promise(q => F.onsubmit = e => { e.preventDefault(); if (I.value.trim()) q(); else I.focus(); })); const ok = okF(it, I.value); good ??= ok; I.classList.toggle("bad", !ok); if (ok) break; fx("wrong"); if (t) { break; } fb.innerHTML = `<p class="hin">${esc(o.hint ? "Chưa khớp. Xem lại quy tắc, soát chính tả rồi thử lại." : "Chưa khớp. Soát dạng từ và chính tả rồi thử lại.")}</p>`; down(); }
    I.blur(); I.disabled = true; $("button", F).remove(); if (okF(it, I.value)) fx("good"); else { I.classList.add("bad"); }
  } else { if (hear && !o.silent) LB.onclick(); good = await r.choose($$(".opt", r.b), e => e.dataset.i === "0"); fx("good"); }
  A.stop(); $$(".opt", r.b).forEach(e => { if (e.dataset.i !== "0" && !e.classList.contains("no")) e.classList.add("fade"); }); $(".qo", r.b)?.classList.remove("hid"); const e = $(".hq .en", r.b); if (e && it.k === "H") e.hidden = false; ls?.classList.add("op");
  fb.innerHTML = whyH(it, good || it.k !== "F"); down(); mark(kind(it), it.q || it.o[0], good, r.code); if (good) burst(fb, 8); if (it.k !== "F" || okF(it, $("input", r.b).value)) r.cap(line(good ? "any" : "try")); r.slip = 0; if (it.say) { r.cap(it.say); await hostSay(r, it.say); } return good;
}
