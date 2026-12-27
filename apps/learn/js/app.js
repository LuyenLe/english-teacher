/* Home map, lesson flow, review, bookshelf, cinema, stickers and the grown-ups' corner. */
let DB, STROKE, CUR = null, TAB = "learn"; const LS = {};
const W1 = { S00: "#58b368", S01: "#ef8354", S02: "#3a9bd9", S03: "#3f9b6b", S04: "#5f7fd6", S05: "#c9774a", S06: "#8c6bd1", S07: "#d95f8c" };
const WHOW = { S00: "quill", S01: "pip", S02: "gus", S03: "chip", S04: "rex", S05: "meg", S06: "quill", S07: "pat" }, BGW = { house: "room" };
const LI = c => DB.les.findIndex(l => l.id === c), stg = l => DB.stages.find(s => s.id === l.st) || DB.stages[0], bgw = s => BGW[s.bg] || s.bg;
/* writing lessons are woven between the first sound lessons, so the map keeps them on the same path */
const world = (l, i) => l.st === "S00" && i > 7 ? "S01" : l.st;
const sess = c => ST.l[c]?.s || [], isDone = c => sess(c).length >= DB.les[LI(c)].n;
const nextL = () => DB.les.find(l => !isDone(l.id)) || null, isOpen = i => ST.set.open || i === 0 || isDone(DB.les[i].id) || isDone(DB.les[i - 1].id);
const icoL = l => { const x = l.gp[0] && LS[l.id]?.ic; return x || l.ic; };
const LVI = { film: "clapper-board", story: "open-book", test: "alien" };

async function lesson(c) { return LS[c] ||= (await getJ("data/lessons.json"))[c]; }

/* ---------- home ---------- */
const TABS = [["learn", "world-map", "Học"], ["review", "alarm-clock", "Ôn"], ["books", "books", "Truyện"], ["films", "clapper-board", "Phim"], ["stick", "star", "Nhãn dán"]];
let heroS;
function home(tab = TAB) {
  TAB = tab; $("#home").hidden = false; $("#play").hidden = true; const due = dueL().length; $("#tabs").innerHTML = TABS.map(([k, i, t]) => `<button data-k="${k}" class="${k === tab ? "on" : ""}">${pic(i)}${t}${k === "review" && due ? `<i>${due}</i>` : ""}</button>`).join(""); $$("#tabs button").forEach(b => b.onclick = () => { fx("card"); home(b.dataset.k); });
  $("#mbtn").innerHTML = ST.set.music ? ico("spk") : `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/></svg>`; $("#mbtn").setAttribute("aria-pressed", !!ST.set.music);
  heroS?.destroy(); heroS = null; const v = $("#view"); v.innerHTML = `<div class="in"></div>`; ({ learn: vLearn, review: vReview, books: vBooks, films: vFilms, stick: vStick, parent: vParent })[tab](v.firstChild); if (tab !== "learn") v.scrollTop = 0; if (ST.set.music) MU.play("home", 1); else MU.stop();
}
function vLearn(v) {
  const nx = nextL(), l = nx || DB.les[95], s = stg(l), hi = LI(l.id);
  v.innerHTML = `<div class="hero"><div class="hs"></div><p>${nx ? `Bài ${hi + 1}: ${esc(l.vi)}` : "Con đã học hết 96 bài. Giỏi quá!"}</p><button class="btn go big" id="cont">${nx ? (sess(l.id).length ? "Học tiếp" : "Vào học") : "Ôn lại"}${ico("play")}</button></div>` + DB.stages.map(S => {
    const ls = DB.les.map((x, i) => [x, i]).filter(([x, i]) => world(x, i) === S.id), dn = ls.filter(([x]) => isDone(x.id)).length;
    return `<section class="world" id="${S.id.toLowerCase()}" style="--w1:${W1[S.id]}"><div class="head">${bgHTML(bgw(S))}<h2>${esc(S.t)}<small>${esc(S.d)}. Xong ${dn} trên ${ls.length} bài.</small></h2></div><div class="path">${ls.map(([x, i]) => { const d = isDone(x.id), o = isOpen(i); return `<button class="node ${d ? "dn" : x === nx ? "cu" : o ? "" : "lk"}" data-i="${i}"><span class="c">${pic(x.ic)}${d ? `<span class="bd">${ico("ok")}</span>` : o ? "" : `<span class="bd">${ico("lock")}</span>`}</span>Bài ${i + 1}<br>${esc(x.vi)}</button>`; }).join("")}</div></section>`;
  }).join("");
  heroS = new Scene($(".hs", v)); heroS.bg(bgw(s)); const who = WHOW[s.id]; heroS.beat({ a: [who + "@22,42^1.15!happy", "L:" + (l.gp[0]?.[0] || "a") + "@77,42!dance"] });
  $("#cont").onclick = () => { fx("pick"); nx ? openL(hi) : home("review"); }; $$(".node", v).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (!isOpen(i)) { fx("wrong"); sheet(`<div class="rowt">${pic("locked")}<div><h2>Bài này chưa mở</h2><p>Con học xong bài ${i} trước nhé. Bố mẹ có thể mở tất cả bài trong mục Phụ huynh.</p></div></div><button class="btn go" data-x>Đã hiểu</button>`); return; } fx("pick"); openL(i); });
}
function sheet(html) { const s = $("#sheet"); s.innerHTML = `<div class="sh" role="dialog" aria-modal="true">${html}</div>`; s.hidden = false; s.onclick = e => { if (e.target === s || e.target.closest("[data-x]")) { s.hidden = true; } }; $("button", s)?.focus({ preventScroll: true }); return s.firstChild; }
const stepIcon = (t, i) => /^Phim|xem phim/.test(t) ? "clapper-board" : /^Truyện/.test(t) ? "open-book" : /viết/i.test(t) ? "pencil" : /^Âm/.test(t) ? "ear" : ["magnifying-glass-tilted-left", "puzzle-piece", "artist-palette"][i % 3];
function openL(i) {
  const l = DB.les[i], dn = sess(l.id), cu = l.ses.findIndex((_, k) => !dn.includes(k)); A.load(l.id).catch(() => { }); lesson(l.id).catch(() => { });
  const e = sheet(`<div class="rowt">${pic(l.ic)}<div><h2>Bài ${i + 1}: ${esc(l.vi)}</h2><p class="note" style="margin:2px 0 0">Mỗi phần chỉ vài phút. Mệt thì nghỉ, mai học tiếp.</p></div><button class="rnd" data-x aria-label="Đóng">${ico("x")}</button></div>${l.ses.map((t, k) => { const d = dn.includes(k), ok = d || k === cu || ST.set.open; return `<button class="stp ${k === cu ? "cu" : ok ? "" : "lk"}" data-k="${k}" ${ok ? "" : "disabled"}>${pic(stepIcon(t, k))}<span>${esc(t)}</span>${d ? ico("ok") : ok ? ico("play") : ico("lock")}</button>`; }).join("")}`);
  $$(".stp", e).forEach(b => b.onclick = () => { fx("pick"); $("#sheet").hidden = true; playS(l.id, +b.dataset.k); });
}

/* ---------- playing a session ---------- */
function openPlay(n) { MU.stop(); heroS?.destroy(); heroS = null; $("#home").hidden = true; $("#play").hidden = false; $("#phase").innerHTML = ""; $("#cap").textContent = ""; $("#guide").classList.remove("has"); $("#bar").innerHTML = "<i></i>".repeat(n); $("#model").hidden = true; }
const loading = () => { $("#board").className = "board"; $("#board").innerHTML = `<div class="show"><div class="ac kL dance big1">${buddy("a")}</div></div><p>Đang mở bài...</p>`; };
async function runActs(run, acts, from = 0, onAt) {
  const bars = $$("#bar i"); bars.forEach((b, i) => b.className = i < from ? "dn" : "");
  for (let i = from; i < acts.length; i++) { bars[i].className = "now"; onAt && onAt(i); run.arm(); const a = acts[i]; try { await ACT[a.k](run, a); } catch (e) { if (e === REDO && !run.dead) { i--; continue; } throw e; } if (!run.quiet) ST.seen[a.k] = (ST.seen[a.k] || 0) + (["ask", "quiz", "sent"].includes(a.k) ? 0 : 1); bars[i].className = "dn"; run.cap(""); $("#phase").innerHTML = ""; $("#hand").classList.remove("on"); }
}
function newRun(code) { CUR?.kill(); $("#pbg").innerHTML = bgHTML(bgw(stg(DB.les[LI(code)]))); $("#host").innerHTML = rig(WHOW[DB.les[LI(code)]?.st] || "pip"); return CUR = new Run($("#board"), $("#host"), code); }
async function playS(code, k) {
  const l = DB.les[LI(code)]; openPlay(1); loading(); const run = newRun(code); let t0 = Date.now();
  try {
    const [d] = await Promise.all([lesson(code), A.load("common"), A.load(code)]); run.chk(); run.L = d; const s = d.ses[k], fromAct = ST.cur && ST.cur.c === code && ST.cur.k === k ? ST.cur.i : 0; openPlay(s.a.length);
    if (!fromAct) { run.set(`<div class="show"><div class="ac kL dance big1">${buddy(l.gp[k]?.[0] || l.gp[0]?.[0] || "A")}</div></div><h2 class="sech">${esc(s.t)}</h2>`); fx("magic"); run.mood("happy"); if (k === 0) await run.vi(d.open); else await run.wait(900); }
    await runActs(run, s.a, fromAct, i => { ST.cur = { c: code, k, i }; Store.save(); });
    ST.cur = null; const o = ST.l[code] ||= { s: [] }, first = !o.s.includes(k); o.s = [...new Set([...o.s, k])]; const all = o.s.length >= l.n; if (all && !o.done) { o.done = today(); o.rv = 0; o.due = addDays(today(), 1); } ST.min[today()] = (ST.min[today()] || 0) + Math.round((Date.now() - t0) / 60000); Store.save(); await reward(run, all && first ? "lesson" : "done", l); if ((ST.min[today()] || 0) >= 25 && ST.rest !== today()) { ST.rest = today(); Store.save(); run.set(`<div class="show"><div class="ac kE">${pic("sleeping-face")}</div></div>`); await run.P("rest"); await run.next("Đồng ý"); } home("learn");
  } catch (e) { if (e !== STOP) fail(e); }
}
async function reward(run, key, l) {
  run.phase(""); const pool = ["star", "rocket", "rainbow", "unicorn", "crown", "sauropod", "ice-cream", "rubber-duck", "balloon", "butterfly", "octopus", "trophy", "lollipop", "dolphin", "red-heart", "sunflower", "t-rex", "cookie", "racing-car", "teddy-bear", "whale", "gem-stone", "cherry-blossom", "turtle", l.ic].filter(x => PICS.has(x)); const o = pickN(pool, 3, ST.stick.slice(-6).map(x => x.n)); MU.play("dance", 5);
  try { run.set(`<h2 class="sech">${key === "lesson" ? "Con xong cả bài rồi!" : "Con xong phần này rồi!"}</h2><div class="prz">${o.map(n => `<button class="card" data-n="${n}">${pic(n)}</button>`).join("")}</div>`); fx("cheer"); burst(run.b, 34); run.mood("happy"); await run.P(key); const e = await run.tap($$(".card", run.b)); e.classList.add("yes"); fx("magic"); ST.stick.push({ n: e.dataset.n, w: l.st, x: 15 + Math.random() * 70, y: 40 + Math.random() * 45 }); Store.save(); burst(run.b, 20); await run.wait(900); } finally { MU.stop(); }
}
function fail(e) { console.error(e); A.stop(); MU.stop(); document.body.classList.remove("cinema"); $("#board").className = "board"; $("#board").innerHTML = `<div class="show">${pic("cloud-with-rain", "bob")}</div><p class="sech" style="text-align:center">Chưa mở được bài này</p><p class="note">Kiểm tra mạng rồi thử lại nhé.</p><button class="btn go" id="bk">Về trang chính</button>`; $("#bk").onclick = () => home(); }
$("#quit").onclick = () => { if (!CUR) return home(); fx("card"); CUR.kill(); CUR = null; if (A.ctx?.state === "suspended") A.ctx.resume(); MU.stop(); document.body.classList.remove("cinema"); $("#hand").classList.remove("on"); home(); };
$("#model").onclick = () => { fx("whoosh"); CUR?.redo(); };

/* ---------- read aloud and be judged ---------- */
self.EQX = (a, b) => Mic.same(a, b);
const sayOf = d => { const S = d.ses.flatMap(s => s.a), o = S.filter(a => a.k === "say").flatMap(a => a.w || a.s).filter(t => typeof t === "string" && wkey(t) && A.has(wkey(t))); return [...new Set([...o, ...d.w.filter(w => W(w).s && w.length > 1 && A.has("w:" + w))])].slice(0, 6); };
function vJudge(v) {
  const L = DB.les.filter(l => l.st !== "S00" && (ST.set.open || (ST.l[l.id]?.s || []).length)), off = Mic.C && !Mic.off;
  v.insertAdjacentHTML("beforeend", `<h2 class="sech">Đọc và chấm điểm</h2><p class="note">Nghe mẫu, đọc lại, máy báo đúng hay chưa và chỉ ra từ cần sửa.</p>${VC.can() ? "" : `<div class="pc mc"><p>${off ? "Máy nghe đang tắt." : "Ở đây chưa dùng được micro. Muốn máy chấm, mở trang này bằng Chrome hoặc Safari, hoặc dùng micro của bàn phím."}</p>${off ? `<button class="btn go sm" data-on="mic">${ico("mic")}Bật máy nghe</button>` : ""}<button class="btn sm" data-on="kb">Dùng micro bàn phím</button><p class="note">Micro bàn phím: đổi bàn phím sang tiếng Anh, bấm vào ô chữ, bấm hình micro trên bàn phím rồi nói. Giọng nói do trình duyệt hoặc bàn phím xử lý, app không lưu.</p></div>`}<div class="llist jrows">${L.length ? L.map(l => `<button class="lrow" data-c="${l.id}"><span><b>${esc(l.vi)}</b><small>${ST.jg?.[l.id] != null ? `Cao nhất ${ST.jg[l.id]} điểm` : "Chưa chấm lần nào"}</small></span><em>${ico("mic")}</em></button>`).join("") : `<p class="note">Học xong phần đầu của một bài, bài đó sẽ hiện ở đây.</p>`}</div>`);
  $$("[data-on]", v).forEach(b => b.onclick = () => { ST.set[b.dataset.on] = 1; Store.save(); fx("pick"); home("review"); });
  $$(".jrows .lrow", v).forEach(b => b.onclick = async () => { fx("pick"); if (!VC.can()) { $(".mc", v).scrollIntoView({ behavior: "smooth" }); return; } const c = b.dataset.c; openPlay(1); loading(); const run = newRun(c); run.quiet = true; try { const [d] = await Promise.all([lesson(c), A.load("common"), A.load(c)]); run.chk(); run.L = d; $("#bar i").className = "now"; run.arm(); await ACT.judge(run, { it: sayOf(d), id: c }); home("review"); } catch (e) { if (e !== STOP) fail(e); } });
}
/* ---------- spaced review: 1, 3, 7, 16, 35 days ---------- */
const GAPS = [1, 3, 7, 16, 35], dueL = () => DB.les.filter(l => ST.l[l.id]?.due && ST.l[l.id].due <= today()).slice(0, 12);
function vReview(v) {
  const d = dueL(), dn = DB.les.filter(l => isDone(l.id)); v.innerHTML = `<h2 class="sech">Ôn lại cho nhớ lâu</h2><p class="note">${d.length ? `Hôm nay có ${d.length} bài đến lúc ôn. Mỗi lần ôn khoảng 5 phút.` : dn.length ? "Hôm nay không có bài nào cần ôn. Con vẫn có thể ôn thêm nếu thích." : "Học xong một bài, hôm sau bài đó sẽ hiện ở đây để con ôn."}</p>${dn.length ? `<button class="btn go big" id="rv">Ôn ngay${ico("play")}</button>` : ""}<div class="hero" style="margin-top:22px"><div class="hs"></div></div>`; heroS = new Scene($(".hs", v)); heroS.bg("park"); heroS.beat({ a: ["quill@30!wave", "alarm-clock@70!dance"] }); vJudge(v); const b = $("#rv"); if (b) b.onclick = () => { fx("pick"); playReview(d.length ? d.slice(0, 2) : shuffle(dn).slice(0, 2)); };
}
async function playReview(ls) {
  openPlay(1); loading(); const run = newRun(ls[0].id); run.review = true;
  try {
    const D = await Promise.all(ls.map(l => lesson(l.id))); await A.load("common"); for (const l of ls) await A.load(l.id); run.chk(); run.L = { gp: D.flatMap(d => d.gp), w: D.flatMap(d => d.w) }; const acts = [], ok = w => !/[ ']/.test(w) && W(w).s && A.has("w:" + w), ws = shuffle(run.L.w.filter(ok)), g = shuffle(run.L.gp).slice(0, 4), miss = [...new Set(ls.flatMap(l => Object.values(ST.l[l.id]?.m || {}).flatMap(m => m[2] || [])))].filter(w => DB.w[w] && ok(w));
    if (g.length) acts.push({ k: "gpc", g, x: D[0].ses.flatMap(s => s.a).find(a => a.k === "gpc")?.x || [["m", "M"], ["s", "S"]] }); const bw = [...new Set([...miss, ...ws])]; if (bw.length > 2) { acts.push({ k: "blend", w: bw.slice(0, 4) }); const im = bw.filter(icn); if (new Set(im.map(icn)).size > 2) acts.push({ k: "mean", w: im.slice(0, 5) }); acts.push({ k: "hear", it: [0, 1, 2].map(i => [bw[i], ...decoyWords(run, bw[i], 2)]) }, { k: "spell", w: bw.slice(0, 3).filter(w => parts(w).every(p => p[0].length < 5)) }); }
    const own = D.flatMap(d => d.ses.flatMap(s => s.a)).filter(a => ["match", "find", "cloze", "order", "join", "pick", "phrase", "sort"].includes(a.k)); if (acts.length < 5) acts.push(...shuffle(own).slice(0, acts.length ? 1 : 3)); if (!acts.length) acts.push(D[0].ses.at(-1).a.at(-1));
    openPlay(acts.length); await run.P("review"); await runActs(run, acts); for (const l of ls) { const o = ST.l[l.id]; if (o?.due && o.due <= today()) { o.rv = Math.min(5, (o.rv || 0) + 1); o.due = o.rv >= 5 ? null : addDays(today(), GAPS[o.rv]); } } Store.save(); await reward(run, "done", ls[0]); home("review");
  } catch (e) { if (e !== STOP) fail(e); }
}

/* ---------- bookshelf and cinema ---------- */
const thumb = (l, w) => `<div class="th">${bgHTML(["room", "garden", "park", "forest", "beach", "farm", "city", "castle", "hill", "snow", "pond", "stage"][LI(l.id) * 5 % 12])}<div class="hp">${pic(l.ic)}</div><span class="pl">${ico(w ? "play" : "lock")}</span></div>`;
function shelf(v, title, note, field, seen, go) { const ls = DB.les.filter(l => l[field]); v.innerHTML = `<h2 class="sech">${title}</h2><p class="note">${note}</p><div class="shelf">${ls.map(l => { const ok = ST.set.open || (seen || []).includes(l.id); return `<button class="bk ${ok ? "" : "lk"}" data-c="${l.id}" ${ok ? "" : "disabled"}>${thumb(l, ok)}<b>${esc(l[field])}</b></button>`; }).sort((a, b) => a.includes(" lk") - b.includes(" lk")).join("")}</div>`; $$(".bk", v).forEach(b => b.onclick = () => { fx("pick"); go(b.dataset.c); }); }
const vBooks = v => shelf(v, "Tủ sách của con", "Những truyện con đã tự đọc được. Đọc lại nhiều lần giúp con đọc trôi chảy hơn.", "story", ST.books, c => playOne(c, "story"));
const vFilms = v => shelf(v, "Rạp phim", "Mỗi bài học có một phim ôn lại. Học xong bài nào, phim bài đó mở ra.", "film", ST.films, c => playOne(c, "film"));
async function playOne(c, k) { openPlay(1); loading(); const run = newRun(c); run.quiet = true; try { const [d] = await Promise.all([lesson(c), A.load("common"), A.load(c)]); run.chk(); run.L = d; const a = d.ses.flatMap(s => s.a).find(x => x.k === k); $("#bar i").className = "now"; if (k === "film") await film(run, a, true); else await ACT.story(run, a); home(k === "film" ? "films" : "books"); } catch (e) { if (e !== STOP) fail(e); } }

/* ---------- stickers ---------- */
function vStick(v) {
  const w = DB.stages.filter(s => ST.stick.some(x => x.w === s.id)); v.innerHTML = `<h2 class="sech">Nhãn dán của con</h2><p class="note">${ST.stick.length ? "Kéo nhãn dán để trang trí từng khu nhé." : "Học xong mỗi phần, con được chọn một nhãn dán."}</p>${w.map(s => `<div class="stk" data-w="${s.id}">${bgHTML(bgw(s))}${ST.stick.map((x, i) => x.w === s.id ? `<img class="s" data-i="${i}" src="${isrc(x.n)}" alt="" draggable="false" style="left:${x.x}%;top:${x.y}%">` : "").join("")}</div>`).join("")}`; if (!w.length) { v.insertAdjacentHTML("beforeend", `<div class="hero"><div class="hs"></div></div>`); heroS = new Scene($(".hs", v)); heroS.bg("stage"); heroS.beat({ a: ["pip@30!happy", "star@68^1.6!dance"] }); }
  $$(".stk .s", v).forEach(e => { e.onpointerdown = ev => { e.setPointerCapture(ev.pointerId); fx("pop"); const b = e.parentNode.getBoundingClientRect(), x = ST.stick[+e.dataset.i]; e.onpointermove = m => { x.x = Math.max(4, Math.min(96, (m.clientX - b.left) / b.width * 100)); x.y = Math.max(8, Math.min(94, (m.clientY - b.top) / b.height * 100)); e.style.left = x.x + "%"; e.style.top = x.y + "%"; }; e.onpointerup = e.onpointercancel = () => { e.onpointermove = null; Store.save(); }; }; });
}

/* ---------- grown-ups ---------- */
const STR = [["snd", "Nhận âm và tên chữ", "Nghe rồi chọn đúng chữ"], ["dec", "Đọc từ đã học", "Tự đọc rồi chọn đúng hình hoặc tiếng"], ["new", "Đọc từ thật chưa gặp", "Từ không có trong phần luyện, đo khả năng tự ghép âm"], ["pse", "Đọc từ không có nghĩa", "Chỉ có thể đọc bằng cách ghép âm, không đoán được"], ["lis", "Hiểu khi nghe", "Trả lời câu hỏi được đọc to"], ["und", "Hiểu truyện", "Nghe mẫu, tự đọc rồi trả lời"], ["rea", "Hiểu khi đọc", "Chọn từ, xếp câu, xếp thứ tự ý"], ["wri", "Viết đúng chính tả và câu", "Xếp chữ thành từ, viết câu, viết bài"]];
function vParent(v) {
  const L = Object.entries(ST.l), dn = DB.les.filter(l => isDone(l.id)).length, wpm = L.flatMap(([c, x]) => x.wpm ? [[c, x.wpm.at(-1)]] : []).at(-1), ad = L.flatMap(([, x]) => Object.values(x.ad || {})), miss = [...new Set(L.slice(-6).flatMap(([, x]) => Object.values(x.m || {}).flatMap(m => m[2] || [])))].filter(x => x.length < 24).slice(0, 14), again = L.filter(([c]) => isDone(c)).map(([c, x]) => { const q = Object.values(x.m || {}); return [c, q.reduce((s, m) => s + m[0], 0), q.reduce((s, m) => s + m[1], 0)]; }).filter(([, a, n]) => n >= 6 && a / n < .7).slice(-3);
  v.innerHTML = `<h2 class="sech">Góc phụ huynh</h2><div class="pc"><h3>Con đang ở đâu</h3><p>Đã xong ${dn} trên 96 bài. Hôm nay học ${ST.min[today()] || 0} phút.${wpm ? ` Lần đọc gần nhất: ${wpm[1]} từ mỗi phút. Trẻ bản ngữ cuối lớp 3 đọc khoảng 112 từ mỗi phút.` : ""}</p>${STR.map(([k, t, d]) => { const [a, n] = ST.st[k] || [0, 0]; return `<div class="st1"><b>${t}</b><span>${n ? `${a} trên ${n}` : "Chưa có"}</span><div><i style="width:${n ? a / n * 100 : 0}%"></i></div><small>${d}</small></div>`; }).join("")}<p>Số trên là lần chọn đầu tiên đúng, không tính lượt làm mẫu và làm cùng.</p></div>
  ${again.length ? `<div class="pc"><h3>Nên học lại</h3><p>Con đã học xong nhưng chọn đúng dưới 7 trên 10 câu. Học lại một lần nữa sẽ chắc hơn.</p>${again.map(([c, a, n]) => `<button class="stp" data-ag="${LI(c)}">${pic(DB.les[LI(c)].ic)}<span>Bài ${LI(c) + 1}: ${esc(DB.les[LI(c)].vi)}, đúng ${a} trên ${n}</span>${ico("play")}</button>`).join("")}</div>` : ""}
  ${miss.length ? `<div class="pc"><h3>Nên luyện thêm</h3><p style="font:700 21px/1.7 Andika">${miss.map(esc).join(", ")}</p></div>` : ""}
  <div class="pc"><h3>Cách học cùng con</h3><p>Mỗi ngày một phần, khoảng 5 đến 10 phút. App luôn làm mẫu trước, rồi làm cùng, sau đó con tự làm. Bấm <b>Xem mẫu</b> để xem lại bất cứ lúc nào.</p><p>App chưa chấm được phát âm từng âm lẻ. Khi con đọc to, bố mẹ nghe và chọn Đúng, Chưa chắc hoặc Chưa được. Bố mẹ đã xác nhận ${ad.length} lần, trong đó ${ad.filter(x => x === 2).length} lần đúng.</p><p>Bài viết tay làm trên màn hình hoặc giấy kẻ ô đều được.</p></div>
  <div class="pc"><h3>Cài đặt</h3>${[["music", "Nhạc nền", "Nhạc ở trang chính, truyện và phim"], ["open", "Mở tất cả bài", "Dùng khi con đã biết đọc và muốn bắt đầu từ bài sau"], ...(Mic.C ? [["mic", "Cho con nói vào micro", "Máy nghe con đọc, báo đúng hay chưa và chỉ ra từ cần sửa. Giọng nói được trình duyệt gửi tới dịch vụ nhận giọng nói của hãng, app không lưu. Máy có thể nghe nhầm giọng trẻ em."]] : []), ["kb", "Chấm bằng micro bàn phím", "Dùng khi trang không mở được micro. Đổi bàn phím sang tiếng Anh, bấm vào ô chữ, bấm hình micro trên bàn phím rồi nói."]].map(([k, t, d]) => `<button class="tg ${ST.set[k] ? "on" : ""}" data-s="${k}" role="switch" aria-checked="${!!ST.set[k]}"><span>${t}<small>${d}</small></span><i></i></button>`).join("")}${Mic.C ? "" : "<p>Trình duyệt này chưa hỗ trợ chấm giọng nói. Có thể thử trên Chrome hoặc Safari.</p>"}</div>
  <div class="pc"><h3>Chuyển tiến độ sang máy khác</h3><p>${Store.cloud ? "Tiến độ được lưu riêng theo tài khoản của bạn và tự mở lại trên máy khác." : "Tiến độ đang lưu trên máy này. Chép mã dưới đây, dán vào máy kia rồi bấm Nhập mã."}</p><textarea id="code" aria-label="Mã tiến độ"></textarea><div class="foot"><button class="btn sm" id="cp">Chép mã</button><button class="btn sm" id="im">Nhập mã</button></div><p id="cm" role="status"></p></div>
  <div class="pc"><h3>Bản học thử</h3><p>Nội dung và giọng đọc do máy tạo, đã kiểm tra tự động nhưng chưa được chuyên gia ngữ âm hay người bản ngữ duyệt. Âm nào máy tự kiểm thấy chưa đạt thì app nhờ bố mẹ đọc.</p><p>Hình: Fluent Emoji của Microsoft (giấy phép MIT). Giọng Anh: Kokoro (Apache 2.0). Giọng Việt: Piper, dữ liệu vais1000 (CC BY 4.0). Từ điển âm: CMUdict. Chữ: Andika, Baloo 2 (OFL).</p></div>`;
  $$("[data-ag]", v).forEach(b => b.onclick = () => openL(+b.dataset.ag)); $$(".tg", v).forEach(b => b.onclick = () => { ST.set[b.dataset.s] = ST.set[b.dataset.s] ? 0 : 1; Store.save(); fx("card"); const y = $("#view").scrollTop; home("parent"); $("#view").scrollTop = y; }); const t = $("#code"), m = $("#cm"); t.value = btoa(unescape(encodeURIComponent(JSON.stringify(ST)))); $("#cp").onclick = () => navigator.clipboard.writeText(t.value).then(() => m.textContent = "Đã chép.", () => { t.select(); m.textContent = "Giữ vào ô trên rồi chọn Sao chép."; }); $("#im").onclick = () => { try { const o = JSON.parse(decodeURIComponent(escape(atob(t.value.trim())))); if (o.v !== 1) throw 0; Store.merge(o); Store.save(); home("parent"); $("#cm").textContent = "Đã nhập, không mất bài nào đã học."; } catch { m.textContent = "Mã chưa đúng. Hãy chép lại cả đoạn."; } };
}
function gate() { const a = 3 + Math.random() * 6 | 0, b = 3 + Math.random() * 6 | 0, o = shuffle([a * b, a * b + a, a * b - b]); const e = sheet(`<h2>Mục dành cho người lớn</h2><p class="note">Chọn kết quả của ${a} nhân ${b}</p><div class="opts two2" style="grid-template-columns:repeat(3,1fr)">${o.map(x => `<button class="opt" data-n="${x}">${x}</button>`).join("")}</div>`); $$(".opt", e).forEach(q => q.onclick = () => { $("#sheet").hidden = true; if (+q.dataset.n === a * b) home("parent"); else fx("wrong"); }); }
$("#par").onclick = () => { fx("card"); gate(); }; $("#mbtn").onclick = () => { ST.set.music = ST.set.music ? 0 : 1; Store.save(); home(); };

/* ---------- boot ---------- */
let PICS = new Set();
async function cloud() {
  try { if (!window.claude?.use) return; const [db, u] = await Promise.all([claude.use("db"), claude.use("user")]); if (!db || !u) return; const id = await u.id(); if (!id) return; const d = db.doc("data/users/" + id + "/progress"); const s = await d.get(); if (s.exists && s.data()?.j) { Store.merge(JSON.parse(s.data().j)); } else if (s.metadata?.fromCache) return; Store.cloud = { put: x => d.set({ j: JSON.stringify(x), at: Date.now() }) }; Store.save(); if (!$("#home").hidden && !["parent"].includes(TAB)) home(); } catch { }
}
{
  $("#quit").innerHTML = ico("x"); $("#model").innerHTML = ico("eye") + "Xem mẫu"; Store.load(); const ss = new Scene($("#sscene")); ss.el.style.borderRadius = 0; ss.bg("garden"); ss.beat({ a: ["pip@20!wave", "pat@50!happy", "gus@80!wave", "L:a@35!dance", "L:b@65!dance"] });
  const boot = Promise.all([fetch("data/course.json").then(r => r.json()), fetch("data/strokes.json").then(r => r.json()), loadPics()]).then(([d, s]) => { DB = d; STROKE = s; PICS = new Set(d.pics); }); boot.catch(() => { $(".stt p").textContent = "Chưa tải được. Kiểm tra mạng rồi mở lại trang nhé."; });
  $("#go").onclick = async () => { $("#go").disabled = true; A.init(); fx("cheer"); try { await boot; A.load("common").catch(() => { }); await wait(350); $("#start").remove(); ss.destroy(); home("learn"); setTimeout(() => $(".node.cu")?.scrollIntoView, 0); cloud(); } catch { $("#go").disabled = false; } };
}
