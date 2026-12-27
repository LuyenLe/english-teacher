/* Menu to leave for the front page or another app. Only the web site has other apps next to it: apps/site.py sets self.SITE. */
if (self.SITE) {
  const svg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`;
  const open = () => {
    const el = $("#sheet"); el.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-label="Menu"><div class="rowt" style="justify-content:space-between"><h2>Chọn nơi muốn đến</h2><button class="rnd" data-x aria-label="Đóng">${ico("x")}</button></div>
      <a class="mlk hm" href="../../"><span class="mi">${`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-6h4v6"/></svg>`}</span><span><b>Trang chủ</b><small>Xem tất cả các bản học</small></span></a>
      ${SITE.map(m => `<a class="mlk ${m.here ? "on" : ""}" ${m.here ? 'aria-current="page"' : ""} href="${m.here ? "#" : `../${m.d}/`}"><img src="../${m.d}/img/${m.ic}.webp" alt=""><span><b>${m.t}</b><small>${m.here ? "Bạn đang ở đây" : m.w}</small></span></a>`).join("")}<p class="note">Tiến độ của từng bản được giữ nguyên khi chuyển qua lại.</p></div>`;
    el.hidden = false; el.onclick = e => { const on = e.target.closest(".mlk.on"); if (on) e.preventDefault(); if (e.target === el || e.target.closest("[data-x]") || on) el.hidden = true; }; $("a", el).focus({ preventScroll: true });
  };
  const mk = c => { const b = document.createElement("button"); b.className = "rnd mnu " + c; b.setAttribute("aria-label", "Menu"); b.innerHTML = svg; b.onclick = open; return b; };
  $("#top").prepend(mk("")); $("#start").append(mk("fl"));
}
