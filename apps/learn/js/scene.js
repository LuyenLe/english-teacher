/* Scene engine: characters drawn in SVG, emoji actors, painted backgrounds, and the little stage language used by stories and films. */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Small pictures travel together in data/pics.json; U[name] is ready before the first lesson opens. */
const U = {}, isrc = n => U[n] || (n in RIG ? U[n] = still(n) : `img/${n}.webp`);
/* A character that has a full body looks the same on a word card as in the films. */
const TALL = new Set("rabbit meg man-mage woman-mage cook alien prince robot goat dragon elephant bee honeybee chicken rooster bird hedgehog".split(" ")), still = n => "data:image/svg+xml," + encodeURIComponent(rig(n).replace(/<svg class="rig" viewBox="[^"]*"/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${TALL.has(n) ? "-34 -44 188 204" : "-20 -14 160 174"}"`).replace(/<ellipse class="shd"[^>]*>/, "").replace("<defs>", "<style>.m-sad,.m-o,.m-open,.brow,.tear,.zz,.lid{display:none}</style><defs>"));
async function loadPics() { const d = await fetch("data/pics.json").then(r => r.json()); for (const [n, b] of d) if (!(n in RIG)) U[n] = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: "image/webp" })); }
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
  const F = `url(#${k}f)`, L = `url(#${k}l)`, T = `url(#${k}t)`, dk = mix(r.fur, -.35), D = typeof DECO === "object" && DECO[r.deco] ? DECO[r.deco](r, { F, L, T, dk, mix, k }) : {}, inn = r.inn || "#f7a8b0";
  const ear = {
    mouse: `<g class="earL"><circle cx="24" cy="30" r="20" fill="${F}"/><circle cx="25" cy="31" r="12" fill="#f7a8b0"/></g><g class="earR"><circle cx="96" cy="30" r="20" fill="${F}"/><circle cx="95" cy="31" r="12" fill="#f7a8b0"/></g>`,
    cat: `<g class="earL"><path d="M22 46 24 8q1-5 6-2l26 20z" fill="${F}"/><path d="M29 36 30 17l15 12z" fill="#ffb7a8"/></g><g class="earR"><path d="M98 46 96 8q-1-5-6-2L64 26z" fill="${F}"/><path d="M91 36 90 17 75 29z" fill="#ffb7a8"/></g>`,
    rabbit: `<g class="earL"><rect x="33" y="-26" width="21" height="58" rx="10.5" fill="${F}" transform="rotate(-10 43 30)"/><rect x="38.500" y="-18" width="10" height="42" rx="5" fill="#ffb3c4" transform="rotate(-10 43 30)"/></g><g class="earR"><rect x="66" y="-26" width="21" height="58" rx="10.5" fill="${F}" transform="rotate(12 76 30)"/><rect x="71.500" y="-18" width="10" height="42" rx="5" fill="#ffb3c4" transform="rotate(12 76 30)"/></g>`,
    frog: `<circle cx="36" cy="25" r="17" fill="${F}"/><circle cx="84" cy="25" r="17" fill="${F}"/>`,
    bear: `<g class="earL"><circle cx="28" cy="24" r="15" fill="${F}"/><circle cx="29" cy="25" r="8" fill="${inn}"/></g><g class="earR"><circle cx="92" cy="24" r="15" fill="${F}"/><circle cx="91" cy="25" r="8" fill="${inn}"/></g>`,
    side: `<g class="earL"><circle cx="14" cy="56" r="15" fill="${F}"/><circle cx="15" cy="56" r="8.500" fill="${inn}"/></g><g class="earR"><circle cx="106" cy="56" r="15" fill="${F}"/><circle cx="105" cy="56" r="8.500" fill="${inn}"/></g>`,
    flop: `<g class="earL"><ellipse cx="13" cy="44" rx="17" ry="9" fill="${F}" transform="rotate(20 13 44)"/><ellipse cx="13" cy="45" rx="10" ry="5" fill="${inn}" transform="rotate(20 13 45)"/></g><g class="earR"><ellipse cx="107" cy="44" rx="17" ry="9" fill="${F}" transform="rotate(-20 107 44)"/><ellipse cx="107" cy="45" rx="10" ry="5" fill="${inn}" transform="rotate(-20 107 45)"/></g>`,
    pig: `<g class="earL"><path d="M22 40 17 12q14-2 30 12z" fill="${F}"/><path d="M26 34 23 18q9 0 17 8z" fill="${inn}"/></g><g class="earR"><path d="M98 40l5-28q-14-2-30 12z" fill="${F}"/><path d="M94 34l3-16q-9 0-17 8z" fill="${inn}"/></g>`,
    horse: `<g class="earL"><path d="M32 30 30-4q16 4 22 24z" fill="${F}"/><path d="M35 24 34 5q8 4 11 14z" fill="${inn}"/></g><g class="earR"><path d="M88 30l2-34q-16 4-22 24z" fill="${F}"/><path d="M85 24l1-19q-8 4-11 14z" fill="${inn}"/></g>`,
    big: `<g class="earL"><path d="M30 28Q-18 10-20 54q2 40 44 30z" fill="${F}"/><path d="M24 38Q-8 26-10 54q2 26 30 20z" fill="${inn}"/></g><g class="earR"><path d="M90 28q48-18 50 26-2 40-44 30z" fill="${F}"/><path d="M96 38q32-12 34 16-2 26-30 20z" fill="${inn}"/></g>`,
    none: "", dog: "", owl: `<path d="M26 34 22 6q12 4 26 16zM94 34 98 6Q86 10 72 22z" fill="${F}"/>`,
    chip: `<g class="earL"><circle cx="33" cy="22" r="12" fill="${F}"/><circle cx="33" cy="23" r="6.500" fill="#ffc9a8"/></g><g class="earR"><circle cx="87" cy="22" r="12" fill="${F}"/><circle cx="87" cy="23" r="6.500" fill="#ffc9a8"/></g>`,
  }[r.ear];
  const tail = { thin: `<path class="tail" d="M84 136q34 6 30-22-2-14-12-12" fill="none" stroke="#e79aa0" stroke-width="5" stroke-linecap="round"/>`, fat: `<path class="tail" d="M84 136q36 2 30-32" fill="none" stroke="${mix(r.fur, -.08)}" stroke-width="13" stroke-linecap="round"/>`, bush: `<path class="tail" d="M80 140q48 0 36-50-4-14-16-8 10 26-22 44z" fill="${F}"/>`, none: "" }[r.tail];
  const ey = r.ear === "frog" ? 25 : 54, ex = r.ear === "frog" ? 24 : 19, er = r.beak === 1 ? 15 : r.ear === "frog" ? 11 : 10.5;
  const eye = (x, s) => `<g class="eye ey${s > 0 ? "L" : "R"}"><ellipse cx="${x}" cy="${ey}" rx="${er}" ry="${er * 1.12}" fill="#fff"/><g class="pup pu${s > 0 ? "L" : "R"}"><circle cx="${x + s * 1.2}" cy="${ey + 1}" r="${er * .66}" fill="#2b2030"/><circle cx="${x + s * 1.2 - 2.4}" cy="${ey - 2.6}" r="${er * .24}" fill="#fff"/><circle cx="${x + s * 1.2 + 2}" cy="${ey + 3.4}" r="${er * .12}" fill="#fff"/></g>${r.lash ? `<path d="M${x + s * -8} ${ey - 8}l${s * -4.5}-3.500M${x + s * -9.500} ${ey - 4}l${s * -5}-1.500" stroke="#2b2030" stroke-width="2.200" stroke-linecap="round"/>` : ""}</g><path class="lid" d="M${x - er} ${ey + 1}q${er} ${er} ${er * 2} 0" fill="none" stroke="#2b2030" stroke-width="3" stroke-linecap="round"/>`;
  const my = r.wide ? 60 : r.beak ? 74 : r.snout === "cow" ? 79 : r.snout ? 80 : 77, w = r.wide ? 22 : 9;
  const mouth = r.beak
    ? r.beak === 3 ? `<path class="m-jaw" d="M46 70h28q-4 11-14 11T46 70z" fill="#e0701a"/><path class="m-up" d="M38 67q9-3 14-9 8-5 16 0 5 6 14 9-6 7-22 7t-22-7z" fill="#ffa32e"/><path d="M55 63v2M65 63v2" stroke="#b8630f" stroke-width="2" stroke-linecap="round"/>` : `<path class="m-up" d="M51 62q9-7 18 0l-9 11z" fill="#ffb02e"/><path class="m-jaw" d="M54 66h12l-6 10z" fill="#e08a12"/>`
    : `<path class="m-smile" d="M${60 - w} ${my}q${w} ${w * .9} ${w * 2} 0" fill="none" stroke="#5b2f33" stroke-width="3" stroke-linecap="round"/>
       <path class="m-sad" d="M${60 - w} ${my + 6}q${w} ${-w * .9} ${w * 2} 0" fill="none" stroke="#5b2f33" stroke-width="3" stroke-linecap="round"/>
       <ellipse class="m-o" cx="60" cy="${my + 4}" rx="6" ry="8" fill="#7a2434"/>
       <g class="m-open"><path d="M${60 - w - 1} ${my - 1}h${w * 2 + 2}q0 ${w * .5 + 11} ${-w - 1} ${w * .5 + 11}T${60 - w - 1} ${my - 1}z" fill="#7a2434"/><ellipse cx="60" cy="${my + 9}" rx="${w * .6}" ry="4" fill="#ff7f8c"/>${r.teeth ? `<path d="M55 ${my - 1}h10v5q-5 2-10 0z" fill="#fff"/>` : ""}</g>`;
  const nose = r.beak ? "" : r.wide ? `<circle cx="55" cy="46" r="1.600" fill="${dk}"/><circle cx="65" cy="46" r="1.600" fill="${dk}"/>` : r.snout === "pig" ? `<ellipse cx="60" cy="67" rx="16" ry="11" fill="${mix(r.nose, .12)}"/><ellipse cx="54" cy="67" rx="2.800" ry="4.200" fill="${mix(r.nose, -.4)}"/><ellipse cx="66" cy="67" rx="2.800" ry="4.200" fill="${mix(r.nose, -.4)}"/>` : r.snout === "cow" ? `<ellipse cx="60" cy="77" rx="28" ry="18" fill="${r.nose}"/><ellipse cx="49" cy="69" rx="3.200" ry="4" fill="${mix(r.nose, -.4)}"/><ellipse cx="71" cy="69" rx="3.200" ry="4" fill="${mix(r.nose, -.4)}"/>` : r.snout ? `<ellipse cx="60" cy="76" rx="20" ry="15" fill="${L}"/><ellipse cx="60" cy="67" rx="8" ry="6" fill="#33262b"/><ellipse cx="58" cy="65" rx="2.500" ry="1.500" fill="#ffffff90"/>` : `<ellipse cx="60" cy="69" rx="5.500" ry="4.200" fill="${r.ear === "mouse" ? "#f0727f" : "#e76a6a"}"/><ellipse cx="58.500" cy="67.800" rx="1.800" ry="1.100" fill="#ffffffb0"/>`;
  const limb = r.limb || F, footC = r.shoe || (r.beak ? "#ffb02e" : limb), legC = r.leg || (r.beak ? "#e8961c" : r.limb || mix(r.fur, -.1));
  return `<svg class="rig" viewBox="0 -30 120 192" data-n="${n}"><defs>${g("f", mix(r.fur, .28), mix(r.fur, -.16))}${g("l", "#ffffff", r.lite)}${g("t", mix(r.top, .25), r.topd)}<clipPath id="${k}c"><path d="M60 16c30 0 44 18 44 41 0 25-19 38-44 38S16 82 16 57c0-23 14-41 44-41z"/></clipPath></defs>
<ellipse class="shd" rx="34" ry="5" transform="translate(60 156)" fill="#0003"/>
<g class="lgz"><g class="lgL"><path class="legL" d="M47 138L46 147" fill="none" stroke="${legC}" stroke-width="12" stroke-linecap="round"/><ellipse class="fL" rx="13" ry="7.500" transform="translate(46 150)" fill="${footC}"/></g><g class="lgR"><path class="legR" d="M73 138L74 147" fill="none" stroke="${legC}" stroke-width="12" stroke-linecap="round"/><ellipse class="fR" rx="13" ry="7.500" transform="translate(74 150)" fill="${footC}"/></g></g>
<g class="bod"><g class="bakB">${D.wing || ""}</g>${tail}<g class="armB"></g><g class="tors"><path d="M60 88c26 0 31 30 31 42 0 11-12 16-31 16s-31-5-31-16c0-12 5-42 31-42z" fill="${T}"/><path d="M36 138q24 8 48 0 5-3 6-6-10 7-30 7t-30-7q1 3 6 6z" fill="${legC}"/><g class="belly">${D.tors || ""}</g></g><g class="armF"><g class="arL">
<path class="aL" d="M37 105q-17 9-15 26" fill="none" stroke="${T}" stroke-width="13" stroke-linecap="round"/><circle class="hL" cx="22" cy="131" r="7.500" fill="${limb}"/></g><g class="arR">
<path class="aR" d="M83 105q17 9 15 26" fill="none" stroke="${T}" stroke-width="13" stroke-linecap="round"/><circle class="hR" cx="98" cy="131" r="7.500" fill="${limb}"/></g></g>
<g class="head"><g class="bakH">${D.back || ""}</g><g class="earB">${r.ear === "dog" ? "" : ear}</g><path d="M60 16c30 0 44 18 44 41 0 25-19 38-44 38S16 82 16 57c0-23 14-41 44-41z" fill="${F}"/>
<g clip-path="url(#${k}c)"><g class="mzA">${r.stripe ? `<path d="M60 17v14M49 19l2 11M71 19l-2 11" stroke="${r.stripe}" stroke-width="5" stroke-linecap="round"/>` : ""}${r.patch ? `<ellipse cx="80" cy="51" rx="17" ry="19" fill="${r.patch}"/>` : ""}${D.mark || ""}${r.wide ? `<ellipse cx="60" cy="72" rx="34" ry="19" fill="${L}"/>` : ""}</g></g>
<g class="mzS">${r.wide || r.snout || r.beak ? "" : `<path d="M60 60c17 0 27 7 27 17 0 11-13 17-27 17s-27-6-27-17c0-10 10-17 27-17z" fill="${L}"/>`}</g>
<g class="earF">${r.ear === "dog" ? `<g class="earL"><path d="M26 28C6 30 2 60 10 76q8 8 14-2 4-22 12-38z" fill="${dk}"/></g><g class="earR"><path d="M94 28c20 2 24 32 16 48q-8 8-14-2-4-22-12-38z" fill="${dk}"/></g>` : ""}</g>
<g clip-path="url(#${k}c)"><g class="faceD">${D.face || ""}</g></g><g${r.ear === "frog" ? "" : ` clip-path="url(#${k}c)"`}><g class="face">${r.specs ? `<path class="brg" d="M${60 - ex + er + 4} ${ey}h${2 * (ex - er - 4)}" stroke="#5b4a3a" stroke-width="3"/>` : ""}${[-1, 1].map(q => { const x = 60 + q * ex, N = q < 0 ? "L" : "R"; return `<g class="sd${N}">${D["f" + N] || ""}${r.beak === 1 ? `<ellipse cx="${x}" cy="54" rx="20" ry="21" fill="${L}"/>` : ""}<ellipse class="chk ch${N}" cx="${60 + q * 31}" cy="70" rx="8" ry="5" fill="#ff8c8c" opacity=".45"/>${eye(x, -q)}<g class="brow"><path d="M${x + q * 8} ${ey - 17}l${-q * 15} 5" stroke="#3a2a30" stroke-width="4" stroke-linecap="round"/></g>${r.specs ? `<circle cx="${x}" cy="${ey}" r="${er + 4}" fill="none" stroke="#5b4a3a" stroke-width="3"/>` : ""}${q < 0 ? `<g class="tear"><path d="M${x - 4} ${ey + 14}q-6 9 0 11 6-2 0-11z" fill="#5bc0ff"/></g>` : ""}</g>`; }).join("")}</g></g>
<g class="mzB">${r.beak || r.wide || r.snout ? "" : ``}${nose}${r.whisk ? `<path class="wkL" d="M30 72 12 68M30 78l-18 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path class="wkR" d="M90 72l18-4M90 78l18 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : ""}${r.mshift ? `<g transform="translate(${r.mshift})">${mouth}</g>` : mouth}${D.nose || ""}${r.mous ? `<path d="M60 74q-9-6-18 2 9 5 18 0 9 5 18 0-9-8-18-2z" fill="#4d5160"/>` : ""}</g>
${r.bow ? `<g class="bow"><g transform="translate(88 20) rotate(18)"><path d="M0 0-15-9v18zM0 0l15-9v18z" fill="${r.bow}"/><circle r="4.500" fill="${mix(r.bow, -.2)}"/></g></g>` : ""}
<g class="hatz">${D.hat || ""}</g><g class="zz" font-family="Baloo 2" font-weight="800" fill="#fff" stroke="#5c6bc0" stroke-width="1.500"><text x="98" y="18" font-size="18">z</text><text x="110" y="2" font-size="24">z</text></g></g></g></svg>`;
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
  wake: [wall("#cfe0ff", "#c2d6fb", "#b98a6c", "#96694c") + win(26) + `<div class="rug"></div>`, [["bed", 80, 82, 36], ["teddy-bear", 7, 86, 12]]],
  bed: [wall("#9fb4ef", "#93a9e8", "#8a6a9c", "#6e5080") + win(26, 1) + `<div class="rug"></div>`, [["bed", 80, 82, 36], ["teddy-bear", 7, 86, 12]]],
  kitchen: [wall("#d2f3e6", "#c3ecdc", "#e8c9a0", "#cfa877") + win(28) + `<div class="cnt"></div>`, [["cooking", 90, 63, 13], ["teapot", 74, 62, 10], ["red-apple", 8, 63, 7]]],
  shop: [wall("#ffe0ea", "#ffd3e1", "#d9a070", "#bd8252") + `<div class="shl" style="left:3%"></div><div class="shl" style="right:3%"></div><div class="awn"></div>`, [["balance-scale", 90, 92, 12]]],
  market: [day + `<div class="cty"></div>` + grd("#e2c48c", "#c9a565", 26) + `<div class="awn"></div>`, [["basket", 8, 86, 13], ["red-apple", 92, 82, 9], ["carrot", 97, 92, 9], ["ear-of-corn", 85, 90, 9]]],
  stage: [`<div class="sky" style="background:radial-gradient(circle at 50% 25%,#ff8f6b,#c22f56 75%)"></div><i class="spot"></i><i class="spot b"></i>` + grd("#e2a45e", "#b87838", 24) + `<div class="crt"></div><div class="crt r"></div><div class="val"></div>`, []],
  castle: [sky("#ffc98a", "#ffeccc") + clouds + hill("#a2c96b", "#b9dd84", 26, 1) + grd("#86bb52", "#669b38", 28), [["castle", 82, 73, 40], ["triangular-flag", 8, 76, 14], ["evergreen-tree", 24, 72, 15]]],
};
const bgHTML = n => { const b = BG[n] || BG.garden; return `<div class="bg bg-${n}">${b[0]}${b[1].map(p => `<img class="prop" src="${isrc(p[0])}" alt="" style="left:${p[1]}%;top:${p[2]}%;width:calc(var(--u)*${p[3]})">`).join("")}</div>`; };

/* ---------- stage ---------- */
const WHO = { king: "prince", sheep: "ewe", mice: "mouse", bee: "honeybee", hen: "chicken", dino: "t-rex", clock: "alarm-clock", starfish: "star", stone: "rock", bug: "lady-beetle", squirrel: "chipmunk", chick: "hatching-chick", wizard: "man-mage", witch: "woman-mage", hero: "man-superhero" };
const SCENERY = /tree|house|houses|castle|tent|hut|building|store|school|hospital|slide|fountain|mountain|volcano|^bed$|couch|bridge|barn|cactus|door|window|statue/;
/* what stands on the ground for good: it never hops, pops or dances (it may shake when something is in it) */
const FIXED = /tree|mountain|volcano|house|castle|building|store|hospital|barn|^hut$|fountain/;
const NOFLIP = /arrow|sign|map|button|clock|calendar|letter|name-badge|book|keycap|page|memo|scroll|input|person|man|woman|boy|girl|prince|princess|baby/;
/** Smooth start and stop: a short ramp, steady pace, a short ramp. */
const glide = (u, r = .2) => u < r ? u * u / (2 * r * (1 - r)) : u > 1 - r ? 1 - (1 - u) * (1 - u) / (2 * r * (1 - r)) : (u - r / 2) / (1 - r);
const NEWA = new Set(["sit", "lie", "back", "climb", "slide", "over", "point", "reach", "no", "yes"]);
class Scene {
  /** o.cam: a gentle camera that moves toward whoever is speaking (films and stories). */
  constructor(el, o = {}) {
    this.el = el; el.classList.add("stage"); el.innerHTML = `<div class="bgs"></div><div class="acts"></div>`; this.B = el.firstChild; this.A = el.lastChild; this.a = {}; this.cur = ""; this.beats = 0; this.W = 300; this.H = 200; this.U = 3; this.hd = {};
    this.fit = () => { const r = el.getBoundingClientRect(); if (r.width) { this.U = Math.min(r.width / (this.cam ? 1.07 : 1), r.height * 1.35) / 100; this.W = r.width; this.H = r.height; el.style.setProperty("--u", this.U + "px"); } };
    this.ro = new ResizeObserver(this.fit); this.ro.observe(el); this.fit(); this.cam = o.cam && !calm.matches ? { s: Sp(1, 7, 5.3), x: Sp(50, 7, 5.3), y: Sp(50, 7, 5.3), n: 0 } : null; Motion.scenes.add(this); Motion.go();
  }
  bg(n, keep) { if (n !== this.cur) { this.B.innerHTML = bgHTML(n); this.cur = n; this.newBg = 1; if (this.cam) this.shoot("wide", 1, 50, 50, 1); } if (!keep) { this.A.innerHTML = ""; this.a = {}; this.hd = {}; this.fore(); this.beats = 0; this.talker = null; this.str = null; } }
  has(id) { return this.a[id]; }
  put(id, o = {}, go) {
    let a = this.a[id];
    if (!a) {
      const nm = id.replace(/~\d+$/, ""), kind = id[1] === ":" ? id[0] : RIG[nm] ? "R" : "E", t = id.slice(2), el = document.createElement("div"); el.className = `ac k${kind}`;
      el.innerHTML = `<div class="sc"><div class="fl"><div class="an">${kind === "R" ? rig(nm) : kind === "L" ? buddy(t) : kind === "W" ? `<span class="wsign">${esc(t)}</span>` : /^(rock|star|ice)$/.test(nm) ? `<span class="eyed">${pic(nm)}<i class="peep"><b></b><b></b></i></span>` : pic(nm)}</div></div></div>`;
      a = this.a[id] = { el, kind, name: nm, id, scene: this, x: 50, y: null, s: 1, vx: 0, vy: 0, acc: 0, pxp: this.W / 100 }; el.actor = a; if (kind !== "R") a.prop = new Prop(a); if (RIG[nm]?.big) el.classList.add("tall"); if (RIG[nm]?.z) el.style.setProperty("--z", RIG[nm].z); this.A.append(el); this.set(a, o, 0); el.classList.add("in");
      if (this.beats > 0 && !go && (kind === "R" || LIVE.test(nm)) && a.y == null) { if (a.x < 34 || a.x > 66) { const X = a.x; this.set(a, { x: X < 50 ? -16 : 116 }, 0); a.enter = this.set(a, { x: X }, 1); } else el.classList.add("spring"); } else if (this.beats > 0) el.classList.add(kind === "E" && FIXED.test(nm) ? "rise" : "spring");
      if (kind === "E" && !go && a.x < 46 && LIVE.test(nm) && !PEOPLE.test(nm) && !a.enter) el.classList.add("flip"); return a;
    }
    this.set(a, o, 1); return a;
  }
  place(a, x, y) { a.px = x; a.py = y; a.el.style.left = x + (a.ox?.v || 0) + "%"; a.el.style.top = y + "%"; }
  /** Height of a character in % of the stage. */
  tall(a) { const nm = a.name, w = a.kind === "R" ? this.U * (RIG[nm]?.big ? 28 : 23 * (RIG[nm]?.z || 1)) * 1.6 : this.U * 19; return w * a.s / this.H * 100; }
  set(a, o, mv) {
    const g = a.kind === "R" ? 91 : a.kind === "E" ? 89 : 90; if (o.x != null) a.x = o.x; const oy = a.y; if (o.y !== undefined) a.y = o.y; if (o.s != null) a.s = o.s; if (mv && a.kind === "R" && (o.x != null && Math.abs(o.x - (a.px ?? o.x)) > 5 || o.y !== undefined && o.y !== oy)) a.el.classList.remove("xsit", "xlie", "xback"); if (a.mv?.land) { a.mv = null; a.el.classList.remove("mid", "xclimb", "xslide"); this.place(a, a.px, 91); } const X = a.x, foot = a.kind === "R" && mv && a.px != null && (oy == null) !== (a.y == null), low = 91 - this.tall(a) / 2, Y = a.y ?? (foot ? low : g), c = a.el.classList;
    if (a.px == null) this.place(a, X, Y); if (foot && oy == null) this.place(a, a.px, low); const px = a.px, py = a.py, d = Math.hypot(X - px, Y - py), drop = mv && a.kind === "E" && !LIVE.test(a.name) && Y - py > 14 && Math.abs(X - px) < 14 && !/leaf|feather|snow|balloon|kite|bubbles|airplane|rocket/.test(a.name);
    const t = mv && d ? drop ? .95 : clamp(d / (a.kind === "R" ? 23 : 27), .6, 2.8) * (c.contains("xclimb") ? 1.5 : c.contains("xslide") ? .72 : 1) : 0; c.toggle("mid", a.y != null || foot && t > 0); if (oy !== a.y && a.prop) a.prop.roll *= 1; a.el.firstChild.style.transform = `scale(${a.s})`; a.el.style.zIndex = /footprints|blue-circle|hole/.test(a.name) ? 30 : a.y == null && SCENERY.test(a.name) ? 25 : Math.round(a.y == null ? 60 + (a.kind === "R" ? 2 : 0) : a.y < 60 ? 40 + a.y / 10 : a.y);
    if (t) { a.mv = { land: foot && a.y == null, x0: foot ? a.px : px, y0: foot ? a.py : py, x1: X, y1: Y, T: t, t: 0, drop, r: a.kind === "R" ? .16 : .3 }; if (d > 6) c.add("mov"); if (a.kind === "E" && Math.abs(X - px) > 8 && !PEOPLE.test(a.name)) c.toggle("flip", X > px); } else { a.mv = null; a.vx = a.vy = 0; this.place(a, X, Y); }
    return t;
  }
  anim(a, n) {
    if (!a || a.kind === "E" && FIXED.test(a.name) && n !== "shake") return; if (NEWA.has(n)) n = "x" + n; const c = a.el.classList, pose = ["xsit", "xlie", "xback", "xclimb", "xslide"]; if (n === "stand" || pose.includes(n)) { c.remove(...pose); if (n !== "stand") { c.add(n); if (a.pup && this.beats < 2) a.pup.snap = 1; } return; } if (n === "xover") { c.toggle(n); return; } const face = ["happy", "sad", "shock", "mad", "sleep"], body = ["hop", "pop", "shake", "spin", "dance", "fly", "wave", "shrink", "walk", "xpoint", "xreach", "xno", "xyes"];
    if (face.includes(n) || n === "dance" || n === "wave") c.remove(...face, "dance", "wave");
    c.remove(...body.filter(x => x !== "fly" || n !== "hop")); if (a.pup) a.pup.st = "-"; if (a.prop) a.prop.st = "-"; if (n === "pop") { c.remove("spring"); void a.el.offsetWidth; c.add("spring"); } c.add(n); a.fresh = 2;
  }
  rm(id) {
    if (this.hd[id]) { this.a[this.hd[id].who]?.pup?.drop(); delete this.hd[id]; } const a = this.a[id]; if (!a) return; delete this.a[id]; for (const k in this.hd) if (this.hd[k].who === id) delete this.hd[k]; const end = () => { a.el.classList.add("out"); setTimeout(() => a.el.remove(), 380); };
    if ((a.kind === "R" || a.kind === "E" && LIVE.test(a.name)) && a.y == null) { const L = a.x < 50; this.gone = (this.gone || []).filter(x => x.el.isConnected); this.gone.push(a); a.el.classList.remove("happy", "sad", "shock", "mad", "dance", "hop", "wave", "talk", "spin", "shake"); const t = this.set(a, { x: L ? -18 : 118 }, 1); setTimeout(() => a.el.remove(), t * 1000 + 60); } else end();
  }
  /** Put a thing on somebody's head: it is drawn inside the head, so it nods and hops along. */
  wear(n, who) {
    const h = this.a[who]?.el.querySelector(".head"); if (!h) return; if (n === "crown" && who === "prince") { this.a[who].el.classList.remove("bare"); if (this.a[n]) this.rm(n); return; } this.A.querySelector(`.hatt[data-n="${n}"]`)?.remove(); const o = this.a[n]; if (o) { delete this.a[n]; o.el.remove(); }
    const r = RIG[who], k = { "top-hat": 74, "hatching-chick": 46, "baby-chick": 46, "graduation-cap": 84, "billed-cap": 78, "glass-of-milk": 44 }[n] || 62, e = document.createElementNS("http://www.w3.org/2000/svg", "image"), y = (r.ear === "frog" ? 15 : r.beak ? 22 : 27) - k * .9;
    for (const [a, v] of Object.entries({ href: isrc(n), x: 60 - k / 2, y, width: k, height: k, class: "hatt", "data-n": n })) e.setAttribute(a, v); h.append(e);
  }
  /** Put a thing into somebody's hand. A thing on the stage first travels to the hand. */
  hand(n, who, s = 1) {
    const w = this.a[who]; if (!w) return 0; const h = this.hd[n]; if (h) { this.take(n); } const o = this.a[n]; this.sz = this.sz || {}; this.sz[n] = s;
    if (o && this.beats > 0) { o.to = who; o.from = o.px; const d = Math.abs(o.px - w.x) > 3 ? Math.sign(o.px - w.x) : Math.sign((this.focus(w, false) ?? 50) - w.x) || 1, up = w.y != null, t = this.set(o, up ? { x: w.x + d * 5, y: w.y - this.tall(w) * .12, s: o.s } : { x: w.x + d * 7, y: 91 - this.tall(w) * .42, s: Math.min(o.s, 1) }, 1); if (!t) { o.to = null; this.give(n, who); } return t; }
    this.give(n, who); return 0;
  }
  give(n, who) { const w = this.a[who], o = this.a[n]; if (o) delete this.a[n]; const gone = () => o && o.el.remove(); if (!w) return gone(); const side = o ? (o.from ?? o.px) < w.px ? 0 : 1 : -1, go = (z = 0) => !w.pup && z < 40 ? setTimeout(go, 30, z + 1) : this.hd[n]?.who !== who || this.a[who] !== w ? gone() : w.pup ? w.pup.hold(n, isrc(n.replace(/~\d+$/, "")), 50 * ((this.sz || {})[n] || 1), side, gone) : gone(); for (const k in this.hd) if (this.hd[k].who === who) delete this.hd[k]; this.hd[n] = { who }; go(); }
  /** Take a held thing out of the hand and put it on the stage at the same place. */
  take(n) { const h = this.hd[n]; if (!h) return null; delete this.hd[n]; const w = this.a[h.who]; w?.pup?.drop(); if (!w) return null; const d = w.pup && w.pup.turn.v < 0 ? -1 : 1, a = this.put(n, { x: w.px + d * 7, y: w.y != null ? w.py : 91 - this.tall(w) * .42 }, 1); a.el.classList.remove("in", "spring"); return a; }
  /** What everybody looks at: a new or moving thing at the start of a beat, or what the script names (who?what). */
  gaze(a) { const id = a.look || (this.star && a.id !== this.star && performance.now() < (this.starT || 0) ? this.star : null); return id ? this.a[id] || (this.hd[id] ? this.a[this.hd[id].who] : null) : null; }
  gazeY(a) { const g = this.gaze(a); if (g && g !== a && g.kind !== "R") return g.py; const f = this.talker && this.talker !== a ? this.talker : null; if (f && f.y != null) return f.py; return a.y != null ? 80 : null; }
  /** Where should this one look? At the speaker; the speaker looks at a listener. */
  focus(a, talking) {
    const z = this.gaze(a); if (z && z !== a) return z.px; const L = Object.values(this.a).filter(x => x !== a && x.kind !== "W"); if (!L.length) return null; if (!talking && this.talker && this.talker !== a && this.talker.el.isConnected) return this.talker.px;
    const mv = L.find(x => Math.abs(x.vx) > 6 && x.kind !== "L"); if (mv && !talking) return mv.px; const R = L.filter(x => x.kind === "R" || LIVE.test(x.name)), P = R.length ? R : L; return P.reduce((m, x) => Math.abs(x.px - a.px) < Math.abs(m.px - a.px) ? x : m).px;
  }
  tick(dt) {
    if (!this.el.isConnected) { this.destroy(); return; }
    for (const a of [...Object.values(this.a), ...(this.gone || [])]) {
      const m = a.mv, v0 = a.vx; a.pxp = this.W / 100; if (m) { m.t += dt; const u = Math.min(1, m.t / m.T); let k = glide(u, m.r), ky = k; if (m.drop) { const q = u / .55; ky = q < 1 ? q * q : 1 - .13 * Math.abs(SIN((u - .55) / .45 * Math.PI * 1.5)) * (1 - (u - .55) / .45); k = Math.min(1, u * 1.4); if (q >= 1 && !m.hit) { m.hit = 1; a.land = 1.6; } }
        const x = m.x0 + (m.x1 - m.x0) * k; let y = m.y0 + (m.y1 - m.y0) * ky; a.cy = y; a.vx = (x - a.px) / dt; a.vy = (y - a.py) / dt; a.vr = a.vx; if (a.el.classList.contains("xclimb")) y += .9 * SIN((a.pup?.cp || 0) * 2); this.place(a, x, y); if (u >= 1) { a.el.classList.remove("mov"); if (m.land) { a.el.classList.remove("mid", "xclimb", "xslide"); this.place(a, x, 91); a.land = 1; if (a.pup) a.pup.sq.u -= 1.5; } a.mv = null; if (a.to) { const w = a.to; a.to = null; this.give(a.id, w); } } } else { a.vx = a.vy = 0; if (a.ox && (Math.abs(a.ox.t - a.ox.v) > .02 || Math.abs(a.ox.u) > .02)) { step(a.ox, dt); a.el.style.left = a.px + a.ox.v + "%"; } } a.acc = (a.acc || 0) * .8 + (a.vx - v0) / dt * .2; if (Math.abs(a.acc) < .5) a.acc = 0; if (a.prop) a.prop.tick(dt);
    }
    this.strings(dt); this.film(dt);
  }
  /* ---------- a string on a kite or a balloon: "kite/lion" the lion holds the other end, "kite/-" the end is loose ---------- */
  tie(n, who) { this.str = this.str || {}; const o = this.str[n] ||= { n, p: null }; if (o.who && this.a[o.who]?.pup) this.a[o.who].pup.line = null; o.who = this.a[who] ? who : null; }
  /** Where the hand of a character is, in pixels of the stage. i: 0 left, 1 right. */
  handAt(a, i) { const h = a.pup?.hp?.[i]; if (!h) return [a.px / 100 * this.W, a.py / 100 * this.H]; const R = RIG[a.name], k = this.U * (R.big ? 28 : 23 * (R.z || 1)) / 120 * a.s; return [(a.px + (a.ox?.v || 0)) / 100 * this.W + (h[0] - 60) * k, a.py / 100 * this.H + (h[1] - (a.el.classList.contains("mid") ? 66 : 162)) * k]; }
  strings(dt) {
    if (!this.str) return; if (!this.V?.isConnected) { this.V = document.createElementNS("http://www.w3.org/2000/svg", "svg"); this.V.setAttribute("class", "strs"); this.A.append(this.V); }
    const U = this.U, N = 14, G = this.H * .93, t = (this.st = (this.st || 0) + dt); let out = "";
    for (const k in this.str) {
      const o = this.str[k], a = this.a[k], h = this.hd[k], w = o.who && this.a[o.who]; let K, E = null; if (a) { const sz = 19 * U * a.s, pr = a.prop, kt = /^kite/.test(k), fl = a.el.classList.contains("flip") ? -1 : 1; K = [(a.px / 100) * this.W + ((pr?.mx || 0) / 100 - (kt ? .19 * fl : 0)) * sz, (a.py / 100) * this.H + ((pr?.my || 0) / 100 - (kt ? .14 : 0)) * sz - (a.el.classList.contains("mid") ? 0 : sz / 2)]; } else if (h && this.a[h.who]?.pup?.hd) K = this.handAt(this.a[h.who], this.a[h.who].pup.hd.i); else if (h) continue; else { delete this.str[k]; continue; }
      if (w && w.pup && a) { const i = K[0] > w.px / 100 * this.W ? 1 : 0; w.pup.line = { i, up: Math.atan2(Math.abs(K[0] - w.px / 100 * this.W), w.py / 100 * this.H - K[1]) }; E = this.handAt(w, i); } else if (w?.pup) w.pup.line = null;
      const L = E ? Math.hypot(K[0] - E[0], K[1] - E[1]) * 1.035 : Math.max(9 * U, Math.min(o.L || 0, h ? 22 * U : 34 * U) || (h ? 22 : 34) * U); o.L = o.L ? o.L + (L - o.L) * Math.min(1, dt * (E ? 12 : 3)) : L; const sg = o.L / N; if (o.W !== this.W) { o.W = this.W; o.p = null; }
      if (!o.p) o.p = Array.from({ length: N + 1 }, (_, i) => { const q = i / N, x = E ? K[0] + (E[0] - K[0]) * q : K[0], y = E ? K[1] + (E[1] - K[1]) * q : Math.min(G, K[1] + o.L * q); return [x, y, x, y]; });
      const P = o.p, g = 60 * U * dt * dt, wind = 9 * U * dt * dt * SIN(t * 1.7);
      for (const q of P) { const vx = clamp((q[0] - q[2]) * .965, -4 * U, 4 * U), vy = clamp((q[1] - q[3]) * .965, -4 * U, 4 * U); q[2] = q[0]; q[3] = q[1]; q[0] += vx + wind; q[1] += vy + g; }
      for (let z = 0; z < 14; z++) { P[0][0] = K[0]; P[0][1] = K[1]; if (E) { P[N][0] = E[0]; P[N][1] = E[1]; } for (let i = 0; i < N; i++) { const A = P[i], B = P[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, f = (d - sg) / d / 2; A[0] += dx * f; A[1] += dy * f; B[0] -= dx * f; B[1] -= dy * f; } for (const q of P) if (q[1] > G) { q[1] = G; q[2] += (q[0] - q[2]) * .5; } }
      P[0][0] = K[0]; P[0][1] = K[1]; if (E) { P[N][0] = E[0]; P[N][1] = E[1]; } const f1 = v => v.toFixed(1); let d = `M${f1(P[0][0])} ${f1(P[0][1])}`; for (let i = 1; i < N; i++) d += `Q${f1(P[i][0])} ${f1(P[i][1])} ${f1((P[i][0] + P[i + 1][0]) / 2)} ${f1((P[i][1] + P[i + 1][1]) / 2)}`; d += `L${f1(P[N][0])} ${f1(P[N][1])}`;
      out += `<path d="${d}" stroke="#5b4a5a" stroke-opacity=".45" stroke-width="${f1(.85 * U)}"/><path d="${d}" stroke="#fffdf4" stroke-width="${f1(.42 * U)}"/>` + (E ? `<rect x="${f1(E[0] - 1.5 * U)}" y="${f1(E[1] - .75 * U)}" width="${f1(3 * U)}" height="${f1(1.5 * U)}" rx="${f1(.7 * U)}" fill="#c98a4d" stroke="none"/>` : "");
    }
    this.V.innerHTML = out;
  }
  /* ---------- the camera ---------- */
  /** Frame a shot: scale s, centre x,y (in % of the stage). cut: jump there, otherwise the camera travels. drift: it keeps closing in slowly. */
  shoot(kind, s, x, y, cut, drift = .012) { const C = this.cam; if (!C) return; C.kind = kind; C.s.t = s; C.x.t = x; C.y.t = y; C.dr = drift; C.fol = null; if (cut) { C.s.v = s; C.x.v = x; C.y.v = y; C.s.u = C.x.u = C.y.u = 0; } }
  film(dt) {
    const C = this.cam; if (!C) return; if (C.fol && C.fol.el.isConnected) { C.x.t = clamp(C.fol.px + clamp(C.fol.vx * .25, -9, 9), 0, 100); if (C.fol.y != null || C.fol.mv?.land) C.y.t = C.fol.mv ? C.fol.cy ?? C.fol.py : C.fol.py; }
    if (C.s.t > 1 || C.kind === "wide") C.s.t = Math.min(C.s.t + C.dr * dt * C.s.t, 2.7); step(C.s, dt); step(C.x, dt); step(C.y, dt); const s = Math.max(1, C.s.v), lim = v => clamp(50 - v * s, 100 - 100 * s, 0), x = `translate(${lim(C.x.v).toFixed(3)}%,${lim(C.y.v).toFixed(3)}%) scale(${s.toFixed(4)})`;
    if (x !== C.l) { C.l = x; for (const e of [this.B, this.A]) { e.style.transformOrigin = "0 0"; e.style.transform = s > 1.0005 ? x : ""; } }
  }
  /** The box around some actors, in %. */
  box(l) { let x0 = 100, x1 = 0, y0 = 100, y1 = 0; for (const a of l) { const h = this.tall(a), w = h * this.H / this.W * (a.kind === "R" ? .62 : 1), Y = a.y != null ? a.y + h / 2 : 91, up = a.kind === "L" ? h * .3 : 0; x0 = Math.min(x0, a.x - w / 2); x1 = Math.max(x1, a.x + w / 2); y0 = Math.min(y0, Y - h - up); y1 = Math.max(y1, Y + 3); } return { x0, x1, y0, y1, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; }
  fit2(l, pad = 1.18, max = 1.9) { const b = this.box(l); return [clamp(Math.min(100 / (b.w * pad), 100 / (b.h * pad)), 1, max), b.x, b.y]; }
  /** Somebody seen from behind at the edge of the picture. */
  fore(a, left) { this.F?.remove(); this.F = null; if (!a) return; const e = this.F = document.createElement("div"); e.className = "fore " + (left ? "l" : "r"); e.innerHTML = `<div class="ac kR xback" style="left:50%;top:100%"><div class="sc"><div class="fl"><div class="an">${rig(a.name)}</div></div></div></div>`; e.firstChild.actor = { x: 50, px: 50, vx: 0, y: null, id: "", scene: { focus: () => left ? 99 : 1, gazeY: () => null, talker: 1 } }; if (RIG[a.name]?.big) e.firstChild.classList.add("tall"); if (RIG[a.name]?.z) e.firstChild.style.setProperty("--z", Math.min(1.1, RIG[a.name].z)); const hat = this.a[a.id]?.el.querySelector(".hatt"); this.el.append(e); if (hat) e.querySelector(".head").append(hat.cloneNode()); }
  /** The director: chooses the shot for this beat from what happens in it. A script can ask for one: &wide &close:who &two:a,b &ots:who &item:thing &follow:who. */
  direct(b, fresh) {
    const C = this.cam; if (!C) return; const all = Object.values(this.a).filter(a => !(a.mv && (a.x < 2 || a.x > 98)) && !/^(sun|full-moon|crescent-moon|cloud|rainbow)/.test(a.name)), sp = this.who(b.w), R = all.filter(a => a.kind === "R" || LIVE.test(a.name)), mv = all.filter(a => a.mv && Math.hypot(a.mv.x1 - a.mv.x0, a.mv.y1 - a.mv.y0) > 14 && (a.kind === "R" || LIVE.test(a.name) || VEH.test(a.name) || SAIL.test(a.name))), st = this.star && this.a[this.star]; this.fore();
    const last = C.kind, face = a => a.y != null ? a.y - this.tall(a) * .12 : 91 - this.tall(a) * .6; let q = (b.a || []).find(x => x[0] === "&"), arg; if (q && q.startsWith("&at:")) { const z = q.slice(4).split(","); return this.shoot("at", +z[2] || 1, +z[0], +z[1], C.kind !== "at", 0); } if (q) { [q, arg] = q.slice(1).split(":"); arg = (arg || "").split(",").map(n => this.a[n]).filter(Boolean); }
    const n = C.n++, go = (k, a, cut = k !== last || k === "close" || k === "ots", dr) => this.shoot(k, ...a, cut, dr), others = sp ? R.filter(a => a !== sp).sort((x, y) => Math.abs(x.x - sp.x) - Math.abs(y.x - sp.x)) : R;
    const close = (a, z) => { const h = this.tall(a), s = clamp((z || 66) / (h * .62), 1.25, 2.35), o = others.find(x => x !== a), side = o ? Math.sign(o.x - a.x) : 0; go("close", [s, clamp(a.x + side * 9 / s, 0, 100), face(a) + h * .06]); }, two = l => go("two", this.fit2(l, 1.22, 1.75)), wide = cut => go("wide", [1, sp ? sp.x : 50, 62], cut, .008);
    const ots = a => { const o = others.find(x => x !== a && x.kind === "R" && Math.abs(x.x - a.x) > 24 && x.y == null) , L = o && o.x < a.x, s = 1.75, half = 50 / s; if (!o || a.kind !== "R") return false; const cx = clamp(a.x + (L ? -13 : 13) / s, half, 100 - half); if (R.some(x => x !== a && x !== o && Math.abs(x.x - cx) < half + 3) || Math.abs(o.x - cx) < half - 4) return false; go("ots", [s, cx, face(a) + this.tall(a) * .1]); this.fore(o, L); return true; };
    if (q === "wide") return wide(true); if (q === "close" && (arg[0] || sp)) return close(arg[0] || sp); if (q === "two" && arg.length) return two(arg); if (q === "ots" && (arg[0] || sp) && ots(arg[0] || sp)) return; if (q === "item" && arg.length) return go("item", this.fit2(arg, 1.5, 2.3)); if (q === "follow" && arg.length) { go("follow", [1.55, arg[0].px, arg[0].y != null || arg[0].mv?.y1 !== arg[0].mv?.y0 ? arg[0].py : 64], last === "wide"); C.fol = arg[0]; return; }
    if (fresh || b.end || !all.length) return wide(true); if (all.some(a => a.kind === "L" || a.kind === "W")) { const l = all.filter(a => a.kind === "L" || a.kind === "W" || a === sp || n % 3 === 2 && a.kind === "R"); return go(n % 3 === 2 ? "signs" : "sign", this.fit2(l, 1.14, 1.45), last !== "sign" && last !== "wide"); }
    if (mv.length === 1) { const m = mv[0]; if (m.mv.x0 < 0 || m.mv.x0 > 100) return go("two", this.fit2([m, ...others.slice(0, 1), ...(sp ? [sp] : [])], 1.15, 1.35), last !== "two" && last !== "wide"); go("follow", [1.4, m.px, m.y != null || m.mv.land ? m.py : 64], last === "close" || last === "ots"); C.fol = m; return; }
    if (mv.length > 1) return wide(last === "close" || last === "ots"); if (st && st.kind === "E" && !st.big) return go("item", this.fit2(sp ? [st, sp] : [st], 1.2, 1.8), last !== "item"); if (!sp) return wide(false);
    const hit = (b.a || []).map(x => x.match(/^([a-z0-9-]+)[^!]*!(shock|sad|mad|sleep)$/)).filter(Boolean).map(m => this.a[m[1]]).find(a => a && a === sp); if (hit && last !== "close") return close(sp, 74);
    for (let k = 0; k < 4; k++) { const z = ["close", "ots", "two", "ots"][(n + k) % 4]; if (z === last) continue; if (z === "ots" && ots(sp)) return; if (z === "close") return close(sp); if (z === "two" && others.length) return two([sp, others[0]]); } wide(false);
  }
  /** Run the action list of one beat; returns seconds to wait for movements. */
  beat(b, sfx) {
    let wait = 0; const fresh0 = b.bg && b.bg !== this.cur || !this.beats; this.newBg = 0; this.star = null;
    if (b.bg) this.bg(b.bg); this.talker = null;
    for (const k in this.a) { const a = this.a[k]; a.look = null; if (a.ox) a.ox.t = 0; a.fresh = (a.fresh || 0) - 1; if (a.fresh <= 0) a.el.classList.remove("dance", "hop", "shake", "spin", "happy", "shock", "wave"); else a.el.classList.remove("hop", "shake", "spin"); a.el.classList.remove("xpoint", "xreach", "xno", "xyes"); }
    for (const x of b.a || []) {
      if (x[0] === "%") { const [n, v] = x.slice(1).split("="), e = this.a[n]?.el.querySelector(this.a[n].kind === "R" ? ".rig" : ".pic"); if (e) e.style.filter = `hue-rotate(${v}deg)`; continue; }
      if (x[0] === "~") { const n = x.slice(1); sfx && sfx(n); continue; }
      if (x[0] === "&") continue; const lk = x.match(/^([a-z][a-z-]*)\?([a-z0-9~:-]+)$/i); if (lk) { if (this.a[lk[1]]) this.a[lk[1]].look = lk[2]; continue; }
      const st = x.match(/^([a-z][a-z-]*)\/([a-z-]+)$/); if (st) { this.tie(st[1], st[2]); continue; }
      const hh = x.match(/^([a-z][a-z0-9-]*(?:~\d+)?)=([a-z-]+)(?:\^([\d.]+))?$/); if (hh) { wait = Math.max(wait, this.hand(hh[1], hh[2], +hh[3] || 1)); this.star = hh[1]; continue; }
      const h = x.match(/^([a-z][a-z-]*)\+([a-z-]+)$/); if (h) { this.wear(h[1], h[2]); continue; }
      const m = x.match(/^(-?)((?:[LW]:[^@!^]+)|[a-z0-9-]+(?:~\d+)?)(.*)$/); if (!m) continue; let [, neg, id, r] = m;
      if (neg) { this.A.querySelector(`.hatt[data-n="${id}"]`)?.remove(); this.rm(id); continue; }
      const p = s => { const q = s.match(/(-?[\d.]+)(?:,(-?[\d.]+))?(?:\^([\d.]+))?/); return q ? { x: +q[1], ...(q[2] ? { y: +q[2] } : {}), ...(q[3] ? { s: +q[3] } : {}) } : {}; };
      const at = r.match(/@([^!>]*)/), to = r.match(/>([^!]*)/), an = r.match(/!([a-z]+)/g), sc = !at && r.match(/\^([\d.]+)/), was = this.a[id];
      const A0 = at ? p(at[1]) : sc ? { s: +sc[1] } : {}; const held = this.hd[id] ? this.take(id) : null; if (an) for (const n of ["!climb"]) if (an.includes(n) && was) was.el.classList.add("xclimb");
      if (!(id in RIG) && !LIVE.test(id) && (!was || to || at) && id[1] !== ":") this.star = id; let a = held && (to || at) ? held : was && to && at ? was : this.put(id, at && was && A0.y === undefined && !to ? { ...A0, y: null } : A0, !!to); if (at || to) a.to = null; if (held && at && !to) wait = Math.max(wait, this.set(held, A0, 1)); if (a.enter) { wait = Math.max(wait, a.enter); a.enter = 0; }
      if (to) { void a.el.offsetWidth; const T = p(to[1]); wait = Math.max(wait, this.set(a, { ...T, ...(T.y === undefined && A0.y === undefined ? {} : {}) }, 1)); }
      else if (was && at) wait = Math.max(wait, 1);
      for (const n of an || []) this.anim(a, n.slice(1));
    }
    this.spread(); this.beats++; this.starT = performance.now() + wait * 1000 + 1500; if (!this.quietCam) this.direct(b, fresh0); return wait;
  }
  /** On a small screen characters are wide: people who would stand in each other are moved a little apart. */
  spread() {
    if (!this.cam) return; const L = Object.values(this.a).filter(a => a.kind === "R" && a.y == null && a.x > 0 && a.x < 100 && !/x(lie|climb)/.test(a.el.className)).sort((a, b) => a.x - b.x), z = L.map(a => a.x), hw = a => this.U * 8.6 * (RIG[a.name]?.big ? 1.2 : RIG[a.name]?.z || 1) * a.s / this.W * 100;
    for (let k = 0; k < 14; k++) { for (let i = 1; i < L.length; i++) { const d = hw(L[i - 1]) + hw(L[i]) - (z[i] - z[i - 1]); if (d > 0 && L[i].x - L[i - 1].x > 2) { z[i - 1] -= d / 2; z[i] += d / 2; } } L.forEach((a, i) => z[i] = clamp(z[i], Math.min(a.x, 9), Math.max(a.x, 91))); }
    for (const a of Object.values(this.a)) a.gx = 0; L.forEach((a, i) => { a.gx = clamp(z[i] - a.x, -7, 7); if (Math.abs(a.gx) > .3) { a.ox ||= Sp(0, 40, 11); a.ox.t = a.gx; } });
  }
  /** Put the stage at once into the state after these beats (used when a film is wound back or forward). */
  skip(list) {
    this.quietCam = 1; for (const b of list) this.beat({ ...b, a: (b.a || []).filter(x => x[0] !== "~") }); this.gone = []; for (const a of Object.values(this.a)) if (a.to) { const w = a.to; a.to = null; this.give(a.id, w); } const live = new Set(Object.values(this.a).map(a => a.el));
    for (const e of [...this.A.children]) if (!live.has(e)) e.remove(); for (const a of Object.values(this.a)) { this.set(a, {}, 0); a.el.classList.remove("mov", "spring", "in"); a.enter = 0; if (a.pup) a.pup.snap = 1; } if (this.str) for (const k in this.str) { this.str[k].p = null; this.str[k].L = 0; } this.quietCam = 0; this.star = null;
  }
  who(w) { if (!w) return null; const id = WHO[w] || w; return this.a[id] || (["man", "boy", "girl"].includes(w) ? this.a[Object.keys(this.a).find(k => /man|boy|girl|person|cook|teacher|farmer|judge|detective|health|police|cowboy/.test(k))] : null) || null; }
  /** t: what is said. A speaker takes a small step toward the listener, points when showing something, and shakes or nods the head with "No" and "Yes". */
  talk(who, on, t) {
    const a = this.who(who); if (!a) return a; a.el.classList.toggle("talk", !!on); if (!on) return a; this.talker = a; this.face(); if (a.kind !== "R") return a;
    const f = this.focus(a, true); if (f != null && this.cam && a.y == null && !a.mv && Math.abs(f - a.px) > 22 && !a.el.classList.contains("xsit")) { a.ox ||= Sp(0, 40, 11); a.ox.t = (a.gx || 0) + Math.sign(f - a.px) * Math.min(2.2, Math.abs(f - a.px) / 12); }
    if (t && !/(^| )(shock|dance|wave)( |$)/.test(a.el.className)) { const n = /^(no|not|stop)\b/i.test(t) ? "xno" : /^(yes|ok|okay|sure|right)\b/i.test(t) ? "xyes" : (this.star || a.look) && /\b(look|here is|here's|here are|there is|there's|see)\b/i.test(t) && !(this.hd[this.star]) ? "xpoint" : ""; if (n) { a.el.classList.add(n); if (a.pup) a.pup.st = "-"; } }
    return a;
  }
  /** Side-view pictures (snail, fish…) turn round to the one who speaks; the speaker turns to a listener. */
  face() { for (const a of Object.values(this.a)) if (a.kind === "E" && LIVE.test(a.name) && !PEOPLE.test(a.name) && !a.mv) { const f = this.focus(a, a === this.talker); if (f != null && Math.abs(f - a.px) > 4) a.el.classList.toggle("flip", f > a.px); } }
  destroy() { this.ro.disconnect(); Motion.scenes.delete(this); }
}
