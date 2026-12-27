/* Grown-up people on the same skeleton as the animal friends, and everyday places. Loaded only by the course for adults. */
const PPL = {
  lan:   { fur: "#f3c9a5", hair: "#2a2028", cut: "long", top: "#2f9e8f", topd: "#1f7468", leg: "#31405e", lash: 1 },
  minh:  { fur: "#ecbd95", hair: "#1f1a20", cut: "short", top: "#3c6fd1", topd: "#2a4e99", leg: "#2d3140" },
  emma:  { fur: "#f8d3b8", hair: "#c9702f", cut: "bob", top: "#d9527a", topd: "#a83558", leg: "#3a3d55", lash: 1 },
  jack:  { fur: "#f4c7a3", hair: "#8a5a32", cut: "side", top: "#4f9a56", topd: "#356e3b", leg: "#4b4038", beard: 1 },
  sara:  { fur: "#a96c45", hair: "#2b1a17", cut: "curly", top: "#f0a92e", topd: "#c27f12", leg: "#3b3558", lash: 1 },
  david: { fur: "#8a5636", hair: "#1d1412", cut: "fade", top: "#e9edf5", topd: "#b9c3d6", leg: "#27304a", tie: "#c0392b" },
  mia:   { fur: "#fbdcc4", hair: "#e6b84a", cut: "pony", top: "#7a63d0", topd: "#5641a0", leg: "#38405a", lash: 1 },
  tom:   { fur: "#f1c3a0", hair: "#8c8f99", cut: "side", top: "#5d6b82", topd: "#414c60", leg: "#2f3442", specs: 1, tie: "#2f7de1" },
  grace: { fur: "#efc7a8", hair: "#dfe2e8", cut: "bun", top: "#4b8fb5", topd: "#336a89", leg: "#454a63", lash: 1, specs: 1 },
  ben:   { fur: "#d59a6c", hair: "#3a241a", cut: "short", top: "#f6f1e7", topd: "#d6ccb8", leg: "#3b3029", apron: "#3f7d58" },
  nora:  { fur: "#c68a5e", hair: "#241a1e", cut: "bun", top: "#ffffff", topd: "#cfdbe6", leg: "#3a6f8f", lash: 1, coat: 1 },
};
const HAIR = {
  short: [`<path d="M14 58Q8 6 60 6t46 52q-6-22-20-28-24 8-52-2-14 10-20 30z"/>`, ``],
  side: [`<path d="M14 60Q6 8 58 5q50-1 48 55-5-20-16-29-30 4-50-9-8 18-26 38z"/>`, ``],
  fade: [`<path d="M20 40Q26 8 60 8t40 32q-14-14-40-14T20 40z"/>`, ``],
  bob: [`<path d="M13 62Q8 6 60 6t47 56q-6-20-24-32-30 10-50-4-12 14-20 36z"/>`, `<path d="M8 56Q6 2 60 2t52 54q2 28-10 38H18Q6 84 8 56z"/>`],
  long: [`<path d="M14 60Q8 7 60 6t46 54q-4-18-16-28-20 2-34-12-10 20-42 40z"/>`, `<path d="M8 58Q4 2 60 2t52 56q0 40 4 62-14 10-24-2H28q-10 12-24 2 4-22 4-62z"/>`],
  pony: [`<path d="M14 58Q8 6 60 6t46 52q-6-20-18-28-28 6-56 0-12 8-18 28z"/>`, `<path d="M84 18q42-6 36 50-2 26-16 36 4-32-12-52z"/>`],
  bun: [`<path d="M14 58Q8 7 60 7t46 51q-8-24-46-26-38 2-46 26z"/>`, `<circle cx="60" cy="0" r="17"/>`],
  curly: [`<path d="M13 58q-6-14 4-22-2-14 12-16 4-14 18-10 12-10 24 0 14-4 18 10 14 2 12 16 10 8 6 22-8-20-24-24-24 6-46 0-16 4-24 24z"/>`, `<g>${[[14, 44], [10, 64], [18, 84], [106, 44], [110, 64], [102, 84], [24, 24], [96, 24], [44, 8], [76, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17"/>`).join("")}</g>`],
};
for (const k in PPL) RIG[k] = { lite: PPL[k].fur, ear: "mouse", tail: "none", ...PPL[k] };
{
  const rig0 = rig, shade = (c, p) => "#" + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * (1 + p)).toString(16).padStart(2, "0")).join("");
  rig = n => {
    const r = PPL[n]; let s = rig0(n); if (!r) return s; const [front, back] = HAIR[r.cut], dk = shade(r.fur, -.16);
    s = s.replace(/<g class="earz">.*?<\/g><\/g>/s, `<g fill="${r.hair}">${back}</g><g class="earz"><g class="earL"><ellipse cx="15" cy="60" rx="8" ry="10" fill="${r.fur}"/><ellipse cx="15" cy="60" rx="4" ry="6" fill="${dk}"/></g><g class="earR"><ellipse cx="105" cy="60" rx="8" ry="10" fill="${r.fur}"/><ellipse cx="105" cy="60" rx="4" ry="6" fill="${dk}"/></g></g>`)
      .replace(/<path d="M60 60c17 0 27 7[^>]*>/, r.beard ? `<path d="M16 60q2 38 44 38t44-38q-6 14-18 12-26-10-52 0-12 2-18-12z" fill="${r.hair}" opacity=".9"/>` : "")
      .replace(/<ellipse cx="60" cy="69" rx="5.500"[^>]*><ellipse[^>]*>/, `<path d="M56 68q4 5 8 0" fill="none" stroke="${dk}" stroke-width="3.200" stroke-linecap="round"/>`)
      .replace('<g class="face">', `<g class="hair" fill="${r.hair}">${front}</g><g class="face">`);
    const leg = shade(r.fur, -.1); s = s.replace(/(<path class="leg[LR]"[^>]*stroke=")[^"]*/g, `$1${r.leg}`).replace(/(<ellipse class="f[LR]"[^>]*fill=")[^"]*/g, `$1#33261f`).replace(/(-31-5-31-16c0-12 5-42 31-42z" fill="[^"]*"\/><path d="M36 138[^>]*fill=")[^"]*/, `$1${r.leg}`);
    const extra = (r.tie ? `<path d="M56 94h8l-2 6 5 24-7 8-7-8 5-24z" fill="${r.tie}"/>` : "") + (r.apron ? `<path d="M44 102h32l8 38q-24 8-48 0z" fill="${r.apron}"/><path d="M46 104 50 92M74 104l-4-12" stroke="${r.apron}" stroke-width="4"/>` : "") + (r.coat ? `<path d="M60 92v52M52 92l8 16 8-16" fill="none" stroke="#9fb6c8" stroke-width="2.500"/><rect x="68" y="116" width="11" height="9" rx="2" fill="#7db7d8"/>` : "");
    return extra ? s.replace(/(<g class="tors">.*?)(<\/g>)/s, `$1${extra}$2`) : s;
  };
}
/* places */
const panel = (w1, w2, f1, f2, x = "") => `<div class="sky" style="background:linear-gradient(${w1},${w2})"></div><div class="skirt"></div><div class="grd" style="height:26%;background:linear-gradient(${f1},${f2})"></div>` + x;
Object.assign(BG, {
  cafe: [panel("#f6e3c8", "#eccfa8", "#a9713f", "#8a5830", win(26) + `<div class="cnt"></div>`), [["hot-beverage", 82, 60, 11], ["croissant", 92, 62, 9], ["potted-plant", 6, 80, 15]]],
  office: [panel("#dfe9f3", "#cddbea", "#8f9bb0", "#77839a", win(50)), [["desktop-computer", 12, 74, 17], ["potted-plant", 95, 80, 14], ["bar-chart", 82, 38, 11]]],
  airport: [panel("#d6ecfb", "#eaf6ff", "#aab8c8", "#8d9db0", `<div class="cty"></div>`), [["airplane-departure", 78, 32, 20], ["luggage", 92, 86, 13], ["ticket", 10, 34, 10]]],
  hotel: [panel("#efe0f5", "#e2cdea", "#9c6b52", "#7d5240", `<div class="cnt"></div>`), [["bellhop-bell", 84, 62, 9], ["key", 72, 38, 8], ["potted-plant", 7, 80, 16]]],
  diner: [panel("#ffe1cf", "#ffd0b5", "#9d5f45", "#7f4a34", win(30)), [["fork-and-knife-with-plate", 84, 38, 13], ["potted-plant", 95, 80, 14]]],
  clinic: [panel("#e3f6f4", "#cfece9", "#b7c9cf", "#9db1b8", win(26)), [["stethoscope", 80, 36, 10], ["person-in-bed", 90, 84, 17]]],
  store: [panel("#fff0d6", "#ffe3b8", "#c99a68", "#aa7d4e", `<div class="shl" style="left:3%"></div><div class="shl" style="right:3%"></div>`), [["shopping-bags", 50, 34, 12]]],
  home: [panel("#fde9d9", "#f8d9c0", "#b98357", "#9a6a43", win(50) + `<div class="rug"></div>`), [["couch-and-lamp", 13, 80, 24], ["framed-picture", 82, 36, 12], ["potted-plant", 95, 80, 13]]],
  gym: [panel("#e6e9f5", "#d3d8ec", "#6b7390", "#565d78", win(30)), [["man-lifting-weights", 88, 80, 17], ["sports-medal", 78, 34, 9]]],
  station: [panel("#e7eef0", "#d6e2e6", "#8b98a1", "#717e88", `<div class="cty"></div>`), [["metro", 86, 78, 24], ["mantelpiece-clock", 16, 34, 9]]],
});
