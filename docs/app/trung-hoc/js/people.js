/* The people of the course for adults, and everyday places. Drawing people: js/cast.js. */
const GROWN = {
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
Object.assign(PPL, GROWN); dress(GROWN);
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
