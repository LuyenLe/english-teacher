/* Scene engine: characters drawn in SVG, emoji actors, painted backgrounds, and the little stage language used by stories and films. */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Small pictures travel together in data/pics.json; U[name] is ready before the first lesson opens. */
const U = {}, isrc = n => U[n] || `img/${n}.webp`;
async function loadPics() { const d = await fetch("data/pics.json").then(r => r.json()); for (const [n, b] of d) U[n] = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: "image/webp" })); }
const pic = (n, c = "") => `<img class="pic ${c}" src="${isrc(n)}" alt="" draggable="false">`;

/* ---------- characters ---------- */
const RIG = {
  pip:  { fur: "#b9a08c", lite: "#f3dfcf", ear: "mouse", top: "#ef4a4a", topd: "#c22f38", tail: "thin", teeth: 1 },
  dad:  { fur: "#8f96a6", lite: "#e2e4ea", ear: "mouse", top: "#3f7fd8", topd: "#2b5ca8", tail: "thin", mous: 1, big: 1 },
  mom:  { fur: "#c9a78f", lite: "#fae9dc", ear: "mouse", top: "#8f5bd6", topd: "#6a3bab", tail: "thin", lash: 1, bow: "#ffcf3f", big: 1 },
  gran: { fur: "#d8d3cf", lite: "#ffffff", ear: "mouse", top: "#e58bb0", topd: "#b75f86", tail: "thin", lash: 1, specs: 1, big: 1 },
  pat:  { fur: "#ff9d3d", lite: "#fff0dc", ear: "cat", top: "#2fb6a8", topd: "#1b8a80", tail: "fat", lash: 1, whisk: 1, stripe: "#e2761b" },
  meg:  { fur: "#f6e6ea", lite: "#ffffff", ear: "rabbit", top: "#ffc62e", topd: "#dc9a10", tail: "none", lash: 1, bow: "#ff6f91", teeth: 1 },
  gus:  { fur: "#5fbf4a", lite: "#dff3b8", ear: "frog", top: "#ff8a3c", topd: "#d3651c", tail: "none", wide: 1 },
  rex:  { fur: "#c98a4d", lite: "#fff1df", ear: "dog", top: "#4a7be0", topd: "#3157ab", tail: "fat", snout: 1, patch: "#8b5528" },
  quill:{ fur: "#8a6fc4", lite: "#efe4ff", ear: "owl", top: "#f4b63f", topd: "#c98a1a", tail: "none", beak: 1, specs: 1 },
  chip: { fur: "#b8713a", lite: "#ffe9cd", ear: "chip", top: "#37a65b", topd: "#237a3f", tail: "bush", teeth: 1, stripe: "#7a431b" },
};
let rigN = 0;
function rig(n) {
  const r = RIG[n], k = "r" + ++rigN, g = (id, a, b) => `<radialGradient id="${k}${id}" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const mix = (c, p) => { const v = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)); return "#" + v.map(x => Math.round(p < 0 ? x * (1 + p) : x + (255 - x) * p).toString(16).padStart(2, "0")).join(""); };
  const F = `url(#${k}f)`, L = `url(#${k}l)`, T = `url(#${k}t)`, dk = mix(r.fur, -.35);
  const ear = {
    mouse: `<g class="earL"><circle cx="24" cy="30" r="20" fill="${F}"/><circle cx="25" cy="31" r="12" fill="#f7a8b0"/></g><g class="earR"><circle cx="96" cy="30" r="20" fill="${F}"/><circle cx="95" cy="31" r="12" fill="#f7a8b0"/></g>`,
    cat: `<g class="earL"><path d="M22 46 24 8q1-5 6-2l26 20z" fill="${F}"/><path d="M29 36 30 17l15 12z" fill="#ffb7a8"/></g><g class="earR"><path d="M98 46 96 8q-1-5-6-2L64 26z" fill="${F}"/><path d="M91 36 90 17 75 29z" fill="#ffb7a8"/></g>`,
    rabbit: `<g class="earL"><rect x="33" y="-26" width="21" height="58" rx="10.5" fill="${F}" transform="rotate(-10 43 30)"/><rect x="38.500" y="-18" width="10" height="42" rx="5" fill="#ffb3c4" transform="rotate(-10 43 30)"/></g><g class="earR"><rect x="66" y="-26" width="21" height="58" rx="10.5" fill="${F}" transform="rotate(12 76 30)"/><rect x="71.500" y="-18" width="10" height="42" rx="5" fill="#ffb3c4" transform="rotate(12 76 30)"/></g>`,
    frog: `<circle cx="36" cy="25" r="17" fill="${F}"/><circle cx="84" cy="25" r="17" fill="${F}"/>`,
    dog: "", owl: `<path d="M26 34 22 6q12 4 26 16zM94 34 98 6Q86 10 72 22z" fill="${F}"/>`,
    chip: `<g class="earL"><circle cx="33" cy="22" r="12" fill="${F}"/><circle cx="33" cy="23" r="6.500" fill="#ffc9a8"/></g><g class="earR"><circle cx="87" cy="22" r="12" fill="${F}"/><circle cx="87" cy="23" r="6.500" fill="#ffc9a8"/></g>`,
  }[r.ear];
  const tail = { thin: `<path class="tail" d="M84 136q34 6 30-22-2-14-12-12" fill="none" stroke="#e79aa0" stroke-width="5" stroke-linecap="round"/>`, fat: `<path class="tail" d="M84 136q36 2 30-32" fill="none" stroke="${mix(r.fur, -.08)}" stroke-width="13" stroke-linecap="round"/>`, bush: `<path class="tail" d="M80 140q48 0 36-50-4-14-16-8 10 26-22 44z" fill="${F}"/>`, none: "" }[r.tail];
  const ey = r.ear === "frog" ? 25 : 54, ex = r.ear === "frog" ? 24 : 19, er = r.beak ? 15 : r.ear === "frog" ? 11 : 10.5;
  const eye = (x, s) => `<g class="eye" style="transform-origin:${x}px ${ey}px"><ellipse cx="${x}" cy="${ey}" rx="${er}" ry="${er * 1.12}" fill="#fff"/><g class="pup"><circle cx="${x + s * 1.2}" cy="${ey + 1}" r="${er * .66}" fill="#2b2030"/><circle cx="${x + s * 1.2 - 2.4}" cy="${ey - 2.6}" r="${er * .24}" fill="#fff"/><circle cx="${x + s * 1.2 + 2}" cy="${ey + 3.4}" r="${er * .12}" fill="#fff"/></g>${r.lash ? `<path d="M${x + s * -8} ${ey - 8}l${s * -4.5}-3.500M${x + s * -9.500} ${ey - 4}l${s * -5}-1.500" stroke="#2b2030" stroke-width="2.200" stroke-linecap="round"/>` : ""}</g><path class="lid" d="M${x - er} ${ey + 1}q${er} ${er} ${er * 2} 0" fill="none" stroke="#2b2030" stroke-width="3" stroke-linecap="round"/>`;
  const my = r.wide ? 60 : r.beak ? 74 : r.snout ? 80 : 77, w = r.wide ? 22 : 9;
  const mouth = r.beak
    ? `<path class="m-up" d="M51 62q9-7 18 0l-9 11z" fill="#ffb02e"/><path class="m-jaw" d="M54 66h12l-6 10z" fill="#e08a12"/>`
    : `<path class="m-smile" d="M${60 - w} ${my}q${w} ${w * .9} ${w * 2} 0" fill="none" stroke="#5b2f33" stroke-width="3" stroke-linecap="round"/>
       <path class="m-sad" d="M${60 - w} ${my + 6}q${w} ${-w * .9} ${w * 2} 0" fill="none" stroke="#5b2f33" stroke-width="3" stroke-linecap="round"/>
       <ellipse class="m-o" cx="60" cy="${my + 4}" rx="6" ry="8" fill="#7a2434"/>
       <g class="m-open" style="transform-origin:60px ${my - 1}px"><path d="M${60 - w - 1} ${my - 1}h${w * 2 + 2}q0 ${w * .5 + 11} ${-w - 1} ${w * .5 + 11}T${60 - w - 1} ${my - 1}z" fill="#7a2434"/><ellipse cx="60" cy="${my + 9}" rx="${w * .6}" ry="4" fill="#ff7f8c"/>${r.teeth ? `<path d="M55 ${my - 1}h10v5q-5 2-10 0z" fill="#fff"/>` : ""}</g>`;
  const nose = r.beak ? "" : r.wide ? `<circle cx="55" cy="46" r="1.600" fill="${dk}"/><circle cx="65" cy="46" r="1.600" fill="${dk}"/>` : r.snout ? `<ellipse cx="60" cy="76" rx="20" ry="15" fill="${L}"/><ellipse cx="60" cy="67" rx="8" ry="6" fill="#33262b"/><ellipse cx="58" cy="65" rx="2.500" ry="1.500" fill="#ffffff90"/>` : `<ellipse cx="60" cy="69" rx="5.500" ry="4.200" fill="${r.ear === "mouse" ? "#f0727f" : "#e76a6a"}"/><ellipse cx="58.500" cy="67.800" rx="1.800" ry="1.100" fill="#ffffffb0"/>`;
  return `<svg class="rig" viewBox="0 -30 120 192" data-n="${n}"><defs>${g("f", mix(r.fur, .28), mix(r.fur, -.16))}${g("l", "#ffffff", r.lite)}${g("t", mix(r.top, .25), r.topd)}</defs>
<ellipse cx="60" cy="156" rx="34" ry="5" fill="#0003"/>${tail}
<g class="legs"><ellipse class="legL" cx="46" cy="150" rx="13" ry="8" fill="${r.beak ? "#ffb02e" : F}"/><ellipse class="legR" cx="74" cy="150" rx="13" ry="8" fill="${r.beak ? "#ffb02e" : F}"/></g>
<path d="M60 88c26 0 31 30 31 44 0 12-12 18-31 18s-31-6-31-18c0-14 5-44 31-44z" fill="${T}"/><path d="M42 146q18 5 36 0 9-3 12-9-10 7-30 7t-30-7q3 6 12 9z" fill="${F}"/>
<g class="armL" style="transform-origin:36px 104px"><path d="M37 104q-17 9-15 26" fill="none" stroke="${T}" stroke-width="13" stroke-linecap="round"/><circle cx="22" cy="131" r="7.500" fill="${F}"/></g>
<g class="armR" style="transform-origin:84px 104px"><path d="M83 104q17 9 15 26" fill="none" stroke="${T}" stroke-width="13" stroke-linecap="round"/><circle cx="98" cy="131" r="7.500" fill="${F}"/></g>
<g class="head" style="transform-origin:60px 92px">${ear}<path d="M60 16c30 0 44 18 44 41 0 25-19 38-44 38S16 82 16 57c0-23 14-41 44-41z" fill="${F}"/>
${r.stripe ? `<path d="M60 17v14M49 19l2 11M71 19l-2 11" stroke="${r.stripe}" stroke-width="5" stroke-linecap="round"/>` : ""}${r.patch ? `<ellipse cx="80" cy="51" rx="17" ry="19" fill="${r.patch}"/>` : ""}
${r.ear === "dog" ? `<g class="earL"><path d="M26 28C6 30 2 60 10 76q8 8 14-2 4-22 12-38z" fill="${dk}"/></g><g class="earR"><path d="M94 28c20 2 24 32 16 48q-8 8-14-2-4-22-12-38z" fill="${dk}"/></g>` : ""}
${r.beak ? `<ellipse cx="41" cy="54" rx="20" ry="21" fill="${L}"/><ellipse cx="79" cy="54" rx="20" ry="21" fill="${L}"/>` : r.wide ? `<ellipse cx="60" cy="72" rx="34" ry="19" fill="${L}"/>` : r.snout ? "" : `<path d="M60 60c17 0 27 7 27 17 0 11-13 17-27 17s-27-6-27-17c0-10 10-17 27-17z" fill="${L}"/>`}
<ellipse class="chk" cx="29" cy="70" rx="8" ry="5" fill="#ff8c8c" opacity=".45"/><ellipse class="chk" cx="91" cy="70" rx="8" ry="5" fill="#ff8c8c" opacity=".45"/>
${eye(60 - ex, 1)}${eye(60 + ex, -1)}<g class="brow"><path d="M${60 - ex - 8} ${ey - 17}l15 5M${60 + ex + 8} ${ey - 17}l-15 5" stroke="#3a2a30" stroke-width="4" stroke-linecap="round"/></g>
${nose}${r.whisk ? `<path d="M30 72 12 68M30 78l-18 3M90 72l18-4M90 78l18 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : ""}${mouth}
${r.mous ? `<path d="M60 74q-9-6-18 2 9 5 18 0 9 5 18 0-9-8-18-2z" fill="#4d5160"/>` : ""}${r.specs ? `<g fill="none" stroke="#5b4a3a" stroke-width="3"><circle cx="${60 - ex}" cy="${ey}" r="${er + 4}"/><circle cx="${60 + ex}" cy="${ey}" r="${er + 4}"/><path d="M${60 - ex + er + 4} ${ey}h${2 * (ex - er - 4)}"/></g>` : ""}
${r.bow ? `<g transform="translate(88 20) rotate(18)"><path d="M0 0-15-9v18zM0 0l15-9v18z" fill="${r.bow}"/><circle r="4.500" fill="${mix(r.bow, -.2)}"/></g>` : ""}
<g class="tear"><path d="M${60 - ex - 4} ${ey + 14}q-6 9 0 11 6-2 0-11z" fill="#5bc0ff"/></g><g class="zz" font-family="Baloo 2" font-weight="800" fill="#fff" stroke="#5c6bc0" stroke-width="1.500"><text x="98" y="18" font-size="18">z</text><text x="110" y="2" font-size="24">z</text></g></g></svg>`;
}
const HUES = ["#ff5d5d", "#ff9330", "#f2b705", "#35b558", "#1fa6d6", "#5c7cfa", "#a463e8", "#ef5da8"];
const hue = s => HUES[[...String(s).toLowerCase()].reduce((a, c) => a + "satpinmdgockelurhbfjvwxyzq".indexOf(c), 0) % HUES.length] || HUES[0];
const buddy = (t, c = "") => `<span class="buddy ${/[bdfhiklt]|[A-Z]/.test(t) ? "" : "xh"} ${c}" style="--c:${hue(t)}"><i class="eyes"><b></b><b></b></i><span class="bt">${esc(t.replace("_e", "‑e"))}</span><i class="feet"></i></span>`;

/* ---------- backgrounds: painted layers + emoji props [name, x, y (bottom, %), size] ---------- */
const sky = (a, b) => `<div class="sky" style="background:linear-gradient(${a},${b})"></div>`;
const clouds = `<i class="cl" style="top:9%;--s:1;animation-duration:70s"></i><i class="cl" style="top:21%;--s:.65;animation-duration:95s;animation-delay:-50s"></i><i class="cl" style="top:4%;--s:.8;animation-duration:120s;animation-delay:-85s"></i>`;
const hill = (c, d, y, o = 0) => `<svg class="hl" viewBox="0 0 200 60" preserveAspectRatio="none" style="bottom:${y}%"><path d="${o ? "M0 40Q40 0 90 26T200 14V60H0z" : "M0 26Q50-6 110 24T200 30V60H0z"}" fill="${c}"/><path d="${o ? "M0 40Q40 0 90 26T200 14" : "M0 26Q50-6 110 24T200 30"}" fill="none" stroke="${d}" stroke-width="2.500"/></svg>`;
const grd = (a, b, h) => `<div class="grd" style="height:${h}%;background:linear-gradient(${a},${b})"></div>`;
const wall = (a, b, f, g) => `<div class="sky" style="background:repeating-linear-gradient(90deg,${a} 0 7%,${b} 7% 14%)"></div><div class="skirt"></div><div class="grd" style="height:26%;background:linear-gradient(${f},${g})"></div>`;
const win = (x = 50, n = 0) => `<div class="win${n ? " nt" : ""}" style="left:${x}%"><i></i></div>`;
const stars = `<div class="stars"></div><div class="stars b"></div><i class="mn"></i>`;
const day = sky("#6cc7ff", "#d9f4ff") + `<i class="sn"></i>` + clouds;
const BG = {
  garden: [day + hill("#8fd66b", "#a9e586", 22) + grd("#6cc24a", "#4ea436", 30), [["house-with-garden", 14, 72, 24], ["deciduous-tree", 90, 74, 26], ["sunflower", 78, 82, 9], ["tulip", 5, 86, 9], ["hibiscus", 95, 92, 8]]],
  hill: [day + hill("#a7dd7f", "#c2ee9d", 34, 1) + hill("#7ccb55", "#97de72", 20) + grd("#63b843", "#4a9c31", 24), [["deciduous-tree", 8, 64, 17], ["evergreen-tree", 93, 66, 18], ["blossom", 88, 90, 7]]],
  forest: [sky("#8fd8c0", "#e8fbd8") + clouds + hill("#5cab62", "#79c47c", 26, 1) + grd("#4c9a48", "#35782f", 28), [["evergreen-tree", 6, 77, 36], ["deciduous-tree", 26, 73, 25], ["evergreen-tree", 74, 73, 27], ["deciduous-tree", 95, 78, 37], ["mushroom", 14, 93, 8], ["herb", 90, 95, 9]]],
  park: [day + hill("#93d977", "#adeb92", 24, 1) + grd("#79ca57", "#55a83a", 30), [["playground-slide", 88, 74, 24], ["deciduous-tree", 7, 75, 28], ["fountain", 32, 72, 14], ["tulip", 97, 92, 8]]],
  farm: [day + hill("#d7dc6a", "#e9ee8a", 24, 1) + hill("#a5cf55", "#bfe272", 16) + grd("#8abf4a", "#6a9e32", 22), [["hut", 12, 72, 25], ["tractor", 91, 73, 19], ["sheaf-of-rice", 78, 77, 10], ["ear-of-corn", 97, 90, 9]]],
  zoo: [day + hill("#a9d977", "#c1ea92", 22) + grd("#dcc27c", "#c2a35a", 28), [["palm-tree", 7, 76, 32], ["palm-tree", 95, 75, 28], ["giraffe", 84, 70, 13], ["rock", 20, 78, 9]]],
  snow: [sky("#9cc9f0", "#eef8ff") + hill("#dcecf8", "#ffffff", 30, 1) + hill("#eef6fc", "#ffffff", 18) + grd("#ffffff", "#d8e8f5", 24) + `<div class="fall"></div><div class="fall b"></div>`, [["evergreen-tree", 8, 76, 28], ["evergreen-tree", 92, 74, 22], ["snowman", 80, 78, 13]]],
  night: [sky("#1c2a63", "#5a5fb0") + stars + hill("#2f5a5e", "#3c6f70", 22) + grd("#2c5a46", "#1f4435", 28), [["house-with-garden", 13, 74, 23], ["evergreen-tree", 93, 76, 26]]],
  space: [sky("#0e1138", "#3a2a78") + stars + grd("#a59bc8", "#7f74a8", 20), [["ringed-planet", 82, 30, 20], ["comet", 15, 22, 10]]],
  sea: [sky("#7fd0ff", "#e2f7ff") + `<i class="sn"></i>` + clouds + `<div class="wv" style="height:42%;--a:#3fa9e6;--b:#2b8bcf"></div><div class="wv b" style="height:32%;--a:#2f97dc;--b:#1f74bb"></div>`, []],
  beach: [day + `<div class="wv" style="height:50%;--a:#48b8ea;--b:#2f9cd8"></div>` + `<div class="sandy"></div>`, [["palm-tree", 7, 82, 38], ["umbrella-on-ground", 90, 82, 18], ["spiral-shell", 80, 95, 7]]],
  pond: [day + hill("#8fd66b", "#a9e586", 30) + grd("#72c550", "#57a93a", 38) + `<div class="pool"></div>`, [["deciduous-tree", 7, 70, 25], ["lotus", 24, 88, 9], ["lotus", 80, 80, 7], ["herb", 96, 90, 9]]],
  river: [day + hill("#8fd66b", "#a9e586", 40, 1) + `<div class="wv" style="height:46%;--a:#57bff0;--b:#3a9fdc"></div>` + grd("#6cc24a", "#4ea436", 20), [["evergreen-tree", 7, 60, 19], ["evergreen-tree", 94, 60, 21], ["rock", 90, 91, 9]]],
  cave: [sky("#4a3d55", "#2b2236") + `<div class="cv"></div>` + grd("#6d5b6a", "#4b3d4b", 24), [["rock", 8, 84, 16], ["rock", 93, 86, 18], ["gem-stone", 86, 72, 6]]],
  city: [day + `<div class="cty"></div>` + `<div class="rd"></div>`, [["office-building", 10, 74, 32], ["department-store", 88, 74, 27], ["deciduous-tree", 27, 76, 14]]],
  street: [day + `<div class="cty"></div>` + `<div class="rd"></div>`, [["houses", 13, 75, 27], ["house", 87, 75, 25], ["deciduous-tree", 70, 76, 14], ["vertical-traffic-light", 97, 88, 14]]],
  school: [wall("#fff0c9", "#ffe8b0", "#d49a5c", "#b87d42") + `<div class="brd">A&ensp;B&ensp;C</div>`, [["books", 9, 77, 14], ["globe-showing-asia-australia", 91, 77, 13], ["backpack", 97, 93, 11]]],
  library: [wall("#e9d7ff", "#e1caff", "#b98052", "#98653b") + `<div class="shl" style="left:3%"></div><div class="shl" style="right:3%"></div>` + win(50), [["books", 90, 93, 12]]],
  room: [wall("#ffd9b8", "#ffd0a8", "#c98a55", "#a96d3c") + win(50) + `<div class="rug"></div>`, [["couch-and-lamp", 13, 80, 24], ["framed-picture", 80, 36, 12], ["teddy-bear", 95, 92, 11]]],
  bed: [wall("#9fb4ef", "#93a9e8", "#8a6a9c", "#6e5080") + win(26, 1) + `<div class="rug"></div>`, [["bed", 80, 82, 36], ["teddy-bear", 7, 86, 12]]],
  kitchen: [wall("#d2f3e6", "#c3ecdc", "#e8c9a0", "#cfa877") + win(28) + `<div class="cnt"></div>`, [["cooking", 90, 63, 13], ["teapot", 74, 62, 10], ["red-apple", 8, 63, 7]]],
  shop: [wall("#ffe0ea", "#ffd3e1", "#d9a070", "#bd8252") + `<div class="shl" style="left:3%"></div><div class="shl" style="right:3%"></div><div class="awn"></div>`, [["balance-scale", 90, 92, 12]]],
  market: [day + `<div class="cty"></div>` + grd("#e2c48c", "#c9a565", 26) + `<div class="awn"></div>`, [["basket", 8, 86, 13], ["red-apple", 92, 82, 9], ["carrot", 97, 92, 9], ["ear-of-corn", 85, 90, 9]]],
  stage: [`<div class="sky" style="background:radial-gradient(circle at 50% 25%,#ff8f6b,#c22f56 75%)"></div><i class="spot"></i><i class="spot b"></i>` + grd("#e2a45e", "#b87838", 24) + `<div class="crt"></div><div class="crt r"></div><div class="val"></div>`, []],
  castle: [sky("#ffc98a", "#ffeccc") + clouds + hill("#a2c96b", "#b9dd84", 26, 1) + grd("#86bb52", "#669b38", 28), [["castle", 82, 73, 40], ["triangular-flag", 8, 76, 14], ["evergreen-tree", 24, 72, 15]]],
};
const bgHTML = n => { const b = BG[n] || BG.garden; return `<div class="bg bg-${n}">${b[0]}${b[1].map(p => `<img class="prop" src="${isrc(p[0])}" alt="" style="left:${p[1]}%;top:${p[2]}%;width:calc(var(--u)*${p[3]})">`).join("")}</div>`; };

/* ---------- stage ---------- */
const WHO = { king: "prince", sheep: "ewe", mice: "mouse", bee: "honeybee", bird: "bird" };
const NOFLIP = /sign|map|button|clock|calendar|letter|name-badge|book|keycap|page|memo|scroll|input|person|man|woman|boy|girl|prince|princess|baby/;
class Scene {
  constructor(el) {
    this.el = el; el.classList.add("stage"); el.innerHTML = `<div class="bgs"></div><div class="acts"></div>`; this.B = el.firstChild; this.A = el.lastChild; this.a = {}; this.cur = "";
    this.fit = () => { const r = el.getBoundingClientRect(); if (r.width) el.style.setProperty("--u", Math.min(r.width, r.height * 1.35) / 100 + "px"); };
    this.ro = new ResizeObserver(this.fit); this.ro.observe(el); this.fit();
  }
  bg(n, keep) { if (n !== this.cur) { this.B.innerHTML = bgHTML(n); this.cur = n; } if (!keep) { this.A.innerHTML = ""; this.a = {}; } }
  has(id) { return this.a[id]; }
  put(id, o = {}) {
    let a = this.a[id];
    if (!a) {
      const kind = id[1] === ":" ? id[0] : RIG[id] ? "R" : "E", t = id.slice(2), el = document.createElement("div"); el.className = `ac k${kind}`;
      el.innerHTML = `<div class="sc"><div class="fl"><div class="an">${kind === "R" ? rig(id) : kind === "L" ? buddy(t) : kind === "W" ? `<span class="wsign">${esc(t)}</span>` : pic(id)}</div></div></div>`;
      a = this.a[id] = { el, kind, x: 50, y: null, s: 1 }; if (RIG[id]?.big) el.classList.add("big"); this.A.append(el); this.set(a, o, 0); el.classList.add("in"); return a;
    }
    this.set(a, o, 1); return a;
  }
  set(a, o, mv) {
    const px = a.x, py = a.y;
    if (o.x != null) a.x = o.x; if (o.y !== undefined) a.y = o.y; if (o.s != null) a.s = o.s;
    const g = a.kind === "R" ? 91 : a.kind === "E" ? 89 : 90, d = Math.hypot(a.x - px, (a.y ?? g) - (py ?? g)), t = mv && d ? Math.min(2.4, Math.max(.6, d / 28)) : 0;
    a.el.style.transition = t ? `left ${t}s cubic-bezier(.45,.05,.4,1),top ${t}s cubic-bezier(.45,.05,.4,1)` : "none";
    a.el.style.left = a.x + "%"; a.el.style.top = (a.y ?? g) + "%"; a.el.classList.toggle("mid", a.y != null); a.el.firstChild.style.transform = `scale(${a.s})`; a.el.style.zIndex = Math.round(a.y == null ? 60 + (a.kind === "R" ? 2 : 0) : a.y < 60 ? 40 + a.y / 10 : a.y);
    if (t && d > 6) { a.el.classList.add("mov"); clearTimeout(a.mt); a.mt = setTimeout(() => a.el.classList.remove("mov"), t * 1000); if (a.kind === "E" && Math.abs(a.x - px) > 8) a.el.classList.toggle("flip", a.x > px); }
    return t;
  }
  anim(a, n) {
    if (!a) return; const c = a.el.classList, face = ["happy", "sad", "shock", "mad", "sleep"], body = ["hop", "pop", "shake", "spin", "dance", "fly", "wave", "shrink", "walk"];
    if (face.includes(n)) { c.remove(...face, "dance"); }
    c.remove(...body.filter(x => x !== "fly" || n !== "hop")); void a.el.offsetWidth; c.add(n); a.fresh = 2;
  }
  rm(id) { const a = this.a[id]; if (!a) return; a.el.classList.add("out"); delete this.a[id]; setTimeout(() => a.el.remove(), 450); }
  /** Run the action list of one beat; returns seconds to wait for movements. */
  beat(b, sfx) {
    let wait = 0;
    if (b.bg) this.bg(b.bg);
    for (const k in this.a) { const a = this.a[k]; a.fresh = (a.fresh || 0) - 1; if (a.fresh <= 0) a.el.classList.remove("dance", "hop", "shake", "spin", "happy", "shock", "wave"); else a.el.classList.remove("hop", "shake", "spin"); }
    for (const x of b.a || []) {
      if (x[0] === "~") { const n = x.slice(1); sfx && sfx(n); continue; }
      const m = x.match(/^(-?)((?:[LW]:[^@!^]+)|[a-z0-9-]+)(.*)$/); if (!m) continue; let [, neg, id, r] = m;
      if (neg) { this.rm(id); continue; }
      const p = s => { const q = s.match(/(-?[\d.]+)(?:,(-?[\d.]+))?(?:\^([\d.]+))?/); return q ? { x: +q[1], ...(q[2] ? { y: +q[2] } : {}), ...(q[3] ? { s: +q[3] } : {}) } : {}; };
      const at = r.match(/@([^!>]*)/), to = r.match(/>([^!]*)/), an = r.match(/!([a-z]+)/g), sc = !at && r.match(/\^([\d.]+)/), was = this.a[id];
      const A0 = at ? p(at[1]) : sc ? { s: +sc[1] } : {};
      let a = was && to && at ? was : this.put(id, at && was && A0.y === undefined && !to ? { ...A0, y: null } : A0);
      if (to) { void a.el.offsetWidth; const T = p(to[1]); wait = Math.max(wait, this.set(a, { ...T, ...(T.y === undefined && A0.y === undefined ? {} : {}) }, 1)); }
      else if (was && at) wait = Math.max(wait, 1);
      for (const n of an || []) this.anim(a, n.slice(1));
    }
    return wait;
  }
  talk(who, on) { const id = WHO[who] || who, a = this.a[id] || (["man", "boy", "girl"].includes(who) ? this.a[Object.keys(this.a).find(k => /man|boy|girl|person|cook|teacher|farmer|judge|detective|health|police|cowboy/.test(k))] : null); if (a) a.el.classList.toggle("talk", on); return a; }
  destroy() { this.ro.disconnect(); }
}
