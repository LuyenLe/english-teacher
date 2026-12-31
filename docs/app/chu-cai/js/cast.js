/* The rest of the cast: animals and people with a whole body, on the same skeleton as the ten friends (js/scene.js).
   z: size. deco: extra parts drawn by DECO (behind the head, on the fur, on the muzzle, a hat, on the clothes, behind the body). */
Object.assign(RIG, {
  bear:     { fur: "#9a6236", lite: "#f6e0c2", ear: "bear", top: "#e25b4a", topd: "#b23a2d", tail: "none", inn: "#d9a273", z: 1.16 },
  panda:    { fur: "#ffffff", lite: "#ffffff", ear: "bear", top: "#5bb85a", topd: "#3a8a3d", tail: "none", limb: "#3a3640", inn: "#55505c", deco: "panda", z: 1.08 },
  fox:      { fur: "#f0803a", lite: "#fff6ea", ear: "cat", top: "#4d6fd1", topd: "#34509f", tail: "bush", deco: "fox" },
  lion:     { fur: "#f2b04c", lite: "#fff0d2", ear: "bear", top: "#c8423c", topd: "#972c2a", tail: "thin", inn: "#c98436", deco: "lion", z: 1.12 },
  tiger:    { fur: "#f79a35", lite: "#fff3e0", ear: "bear", top: "#3aa6a0", topd: "#25787a", tail: "fat", whisk: 1, inn: "#ffd9b0", deco: "tiger", z: 1.08 },
  monkey:   { fur: "#8a5638", lite: "#f6d3b0", ear: "side", top: "#ffd23f", topd: "#dba316", tail: "fat", inn: "#f6d3b0", deco: "monkey", z: .95 },
  cow:      { fur: "#f7f3f0", lite: "#ffffff", ear: "flop", top: "#6fae4e", topd: "#4c8334", tail: "thin", snout: "cow", nose: "#f5b3b3", lash: 1, deco: "cow", z: 1.15 },
  ox:       { fur: "#8a5a3c", lite: "#ecd3b8", ear: "flop", top: "#5b8fd6", topd: "#3f6cab", tail: "thin", snout: "cow", nose: "#e3b29a", deco: "cow", z: 1.2 },
  pig:      { fur: "#f9a9b4", lite: "#ffd7dc", ear: "pig", top: "#6aa7e8", topd: "#437fc2", tail: "none", snout: "pig", nose: "#f0808f" },
  ewe:      { fur: "#e9cdb6", lite: "#f8e6d6", ear: "flop", top: "#fbf7f0", topd: "#d9d0c2", tail: "none", lash: 1, inn: "#f3b8b0", deco: "wool" },
  goat:     { fur: "#e6d3b8", lite: "#fffaf0", ear: "flop", top: "#c96f3a", topd: "#9a4f25", tail: "none", deco: "goat" },
  horse:    { fur: "#a5673f", lite: "#e9c7a4", ear: "horse", top: "#e8b03a", topd: "#bb8620", tail: "fat", snout: 1, deco: "mane", z: 1.18 },
  zebra:    { fur: "#fbfbfb", lite: "#5a5560", ear: "horse", top: "#ef6a7a", topd: "#bf4657", tail: "thin", snout: 1, deco: "zebra", z: 1.12 },
  duck:     { fur: "#ffd84a", lite: "#fff6cf", ear: "none", top: "#4fa3e0", topd: "#3279b3", tail: "none", beak: 3, deco: "tuft", z: .85 },
  chicken:  { fur: "#ffffff", lite: "#ffffff", ear: "none", top: "#e98a3c", topd: "#b9642a", tail: "none", beak: 2, lash: 1, deco: "comb", z: .88 },
  rooster:  { fur: "#d9713a", lite: "#ffe2c0", ear: "none", top: "#2f8f6b", topd: "#1f6a4e", tail: "none", beak: 2, deco: "comb", z: .92 },
  bird:     { fur: "#ef4e5b", lite: "#ffd6cf", ear: "none", top: "#ffd45e", topd: "#dba62c", tail: "none", beak: 2, deco: "bird", z: .72 },
  penguin:  { fur: "#38405c", lite: "#ffffff", ear: "none", top: "#7fc4ea", topd: "#4c97c4", tail: "none", beak: 2, deco: "penguin", z: .9 },
  owl:      { fur: "#8b5e3c", lite: "#ffe9c8", ear: "owl", top: "#6c8f4e", topd: "#4b6a33", tail: "none", beak: 1, z: .92 },
  elephant: { fur: "#a3adbd", lite: "#d3dae4", ear: "big", top: "#f0b429", topd: "#c48a13", tail: "thin", inn: "#f1bcc4", mshift: "-19 4", deco: "trunk", z: 1.3 },
  frog:     { fur: "#7ccf4e", lite: "#eef9c8", ear: "frog", top: "#5a7be0", topd: "#3d58ad", tail: "none", wide: 1, z: .85 },
  mouse:    { fur: "#a9aebb", lite: "#eef0f4", ear: "mouse", top: "#58b368", topd: "#3a8649", tail: "thin", teeth: 1, z: .72 },
  "mouse-face": { fur: "#c9ccd6", lite: "#ffffff", ear: "mouse", top: "#a56fd6", topd: "#7b4aab", tail: "thin", teeth: 1, z: .72 },
  rabbit:   { fur: "#cdbfb4", lite: "#ffffff", ear: "rabbit", top: "#4fb0a5", topd: "#33837a", tail: "none", teeth: 1, z: .92 },
  chipmunk: { fur: "#c47b45", lite: "#fff0dc", ear: "cat", top: "#7a9e3f", topd: "#577629", tail: "bush", teeth: 1, z: .8 },
  hedgehog: { fur: "#d9a878", lite: "#fbe8d2", ear: "chip", top: "#4e8fc0", topd: "#356a93", tail: "none", deco: "spikes", z: .78 },
  turtle:   { fur: "#8ccf6c", lite: "#e9f7cf", ear: "none", top: "#e9d9a0", topd: "#c4ae6b", tail: "none", deco: "shell", z: .85 },
  honeybee: { fur: "#ffcb3b", lite: "#fff0b8", ear: "none", top: "#ffcb3b", topd: "#dd9f14", tail: "none", limb: "#4a3524", deco: "bee", z: .66 },
  dragon:   { fur: "#58b985", lite: "#e8f7cf", ear: "none", top: "#e9f0b4", topd: "#bccb74", tail: "fat", snout: 1, limb: "#4aa574", deco: "dragon", z: 1.2 },
  "t-rex":  { fur: "#7fbf52", lite: "#eef8cf", ear: "none", top: "#dcecaa", topd: "#aec46c", tail: "fat", snout: 1, limb: "#6cab43", teeth: 1, deco: "rex", z: 1.25 },
  robot:    { fur: "#b9c6d8", lite: "#eaf1f8", ear: "none", top: "#6f8fd8", topd: "#4a66a8", tail: "none", limb: "#8a9ab2", deco: "robot" },
  alien:    { fur: "#8fdc6a", lite: "#dff8c8", ear: "none", top: "#8a6fe0", topd: "#5f48ad", tail: "none", deco: "alien", z: .92 },
  ogre:     { fur: "#c85a7c", lite: "#f3b8c4", ear: "none", top: "#6b5b4a", topd: "#473b2e", tail: "none", deco: "ogre", z: 1.22 },
  troll:    { fur: "#8fae62", lite: "#cfe0a4", ear: "side", top: "#8a5a35", topd: "#5f3c22", tail: "none", inn: "#b9cf8a", deco: "ogre", z: 1.25 },
});
/* People. cut: hair; hat and clothes come from DECO. */
const PPL = {}, KIN = {
  boy:      { fur: "#f1c7a0", hair: "#3a2620", cut: "short", top: "#3f8fe0", topd: "#2a68ab", leg: "#3a4160", z: .92 },
  girl:     { fur: "#f6d2b4", hair: "#2f2126", cut: "pony", top: "#ff8a5c", topd: "#d4633a", leg: "#5a4a86", lash: 1, z: .92 },
  baby:     { fur: "#fbdcc4", hair: "#c98a4d", cut: "tuft", top: "#a8d8f0", topd: "#78b4d6", leg: "#a8d8f0", shoe: "#a8d8f0", z: .62 },
  man:      { fur: "#edc19c", hair: "#4a3022", cut: "side", top: "#5b8f5e", topd: "#3f6a43", leg: "#3a3f55", z: 1.18 },
  woman:    { fur: "#f3cdb0", hair: "#6a3a26", cut: "bob", top: "#d9527a", topd: "#a83558", leg: "#3a3d55", lash: 1, z: 1.14 },
  prince:   { fur: "#f1c7a0", hair: "#8a5a32", cut: "side", top: "#4b5fc9", topd: "#33429a", leg: "#2c3570", deco: "king", z: 1.12 },
  farmer:   { fur: "#e6b48a", hair: "#6b4a2e", cut: "short", top: "#d9534a", topd: "#a93a33", leg: "#3f6db0", deco: "farmer", z: 1.16 },
  cook:     { fur: "#f4c7a3", hair: "#3a241a", cut: "short", top: "#ffffff", topd: "#d6dde6", leg: "#4a4f63", deco: "cook", z: 1.14 },
  detective:{ fur: "#edc19c", hair: "#5b3a26", cut: "short", top: "#b58a56", topd: "#86633a", leg: "#3a3540", deco: "detective", z: 1.1 },
  "health-worker": { fur: "#f1c3a0", hair: "#2f2430", cut: "bun", top: "#ffffff", topd: "#cfdbe6", leg: "#3a6f8f", lash: 1, deco: "doctor", z: 1.12 },
  judge:    { fur: "#e9bd98", hair: "#e6e6ea", cut: "curly", top: "#3a3644", topd: "#24212c", leg: "#24212c", specs: 1, deco: "judge", z: 1.14 },
  teacher:  { fur: "#c68a5e", hair: "#241a1e", cut: "bun", top: "#7a63d0", topd: "#5641a0", leg: "#38405a", lash: 1, specs: 1, z: 1.14 },
  "man-mage":   { fur: "#f1c7a0", hair: "#f2f2f6", cut: "side", top: "#3f63c9", topd: "#2a4594", leg: "#2a4594", deco: "wizard", z: 1.14 },
  "woman-mage": { fur: "#f3cdb0", hair: "#7a4a9c", cut: "long", top: "#7a4fc0", topd: "#56348f", leg: "#56348f", lash: 1, deco: "witch", z: 1.1 },
  "man-superhero": { fur: "#f1c7a0", hair: "#2f2430", cut: "side", top: "#2f6fdd", topd: "#1f4ea3", leg: "#2f6fdd", shoe: "#d8362f", deco: "hero", z: 1.12 },
  "woman-elf":  { fur: "#f6dcc0", hair: "#e6c25a", cut: "long", top: "#5a9e5e", topd: "#3d7541", leg: "#6b4a2e", lash: 1, deco: "elf", z: 1.05 },
};
const ln = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, blob = (l, c) => `<g fill="${c}">${l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
const DECO = {
  panda: () => ({ fL: `<ellipse cx="40" cy="56" rx="15" ry="18" fill="#3a3640" transform="rotate(18 40 56)"/>`, fR: `<ellipse cx="80" cy="56" rx="15" ry="18" fill="#3a3640" transform="rotate(-18 80 56)"/>` }),
  fox: () => ({ hat: "", mark: `<path d="M14 58q8 30 46 40 38-10 46-40-14 8-26 6-10-8-20-8t-20 8q-12 2-26-6z" fill="#fff6ea"/>`, tors: `<path d="M46 92q14 10 28 0l-6 18-8 4-8-4z" fill="#fff6ea"/>` }),
  lion: () => ({ back: `<g fill="#a65a22">${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return `<circle cx="${(60 + 45 * Math.cos(a)).toFixed(1)}" cy="${(55 + 42 * Math.sin(a)).toFixed(1)}" r="17"/>`; }).join("")}</g><circle cx="60" cy="55" r="46" fill="#c0702c"/>` }),
  tiger: () => ({ mark: ln("M60 16v16M46 18l4 12M74 18l-4 12M16 52l13 3M17 66l12-1M104 52l-13 3M103 66l-12-1", "#4a2c1c", 5), tors: ln("M32 116l12 2M31 128l11 1M88 116l-12 2M89 128l-11 1", "#ffffff50", 4) }),
  monkey: (r, { L }) => ({ mark: `<path d="M60 40c12-14 34-6 32 14 0 8-4 12-6 16 0 16-14 24-26 24S34 86 34 70c-2-4-6-8-6-16-2-20 20-28 32-14z" fill="${L}"/>`, hat: ln("M54 17q4-14 14-9M60 17q0-10 6-12", "#6d4129", 4) }),
  cow: r => ({ back: `<g fill="#e9d9b0"><path d="M32 26Q14 20 20 0q6 14 24 16z"/><path d="M88 26q18-6 12-26-6 14-24 16z"/></g>`, mark: r.fur === "#f7f3f0" ? `<ellipse cx="86" cy="42" rx="22" ry="24" fill="#3f3a40"/><path d="M14 74q16-8 18 14l-8 14z" fill="#3f3a40"/>` : "", hat: r.fur === "#f7f3f0" ? `<path d="M50 17q10-10 20 0-4 10-10 8-6 2-10-8z" fill="#fff"/>` : `<path d="M48 18q12-12 24 0-4 12-12 9-8 3-12-9z" fill="#6a4029"/>`, tors: `<circle cx="60" cy="98" r="6.500" fill="#f2b705"/>${ln("M60 98v5", "#8a6412", 2.500)}` }),
  wool: () => ({ back: blob([[22, 40, 14], [18, 58, 12], [98, 40, 14], [102, 58, 12], [30, 24, 15], [90, 24, 15]], "#f4eee4"), hat: blob([[34, 24, 13], [48, 15, 14], [62, 12, 15], [76, 15, 14], [88, 25, 12], [60, 24, 12]], "#fffaf2"), tors: blob([[38, 108, 10], [54, 102, 10], [70, 103, 10], [83, 110, 9], [36, 124, 10], [52, 120, 11], [69, 121, 11], [84, 126, 9], [44, 136, 8], [60, 137, 8], [76, 137, 8]], "#fffdf8") }),
  goat: () => ({ back: `<path d="M36 28Q22 8 30-10q2 18 18 30zM84 28q14-20 6-38-2 18-18 30z" fill="#b59a72"/>`, nose: `<path d="M52 92q8 6 16 0l-4 18-4 4-4-4z" fill="#fffaf0"/>` }),
  mane: () => ({ back: `<path d="M44 10Q2 14 8 92q14 8 20-6-8-40 20-60z" fill="#4a2c1c"/>`, hat: `<path d="M46 10q14-14 26-2 2 20-12 32-2-14-14-30z" fill="#4a2c1c"/>`, tors: "" }),
  zebra: () => ({ back: `<path d="M44 8Q4 12 8 90q14 8 20-6-8-40 20-60z" fill="#3a3640"/>`, mark: ln("M17 46l16 4M16 60l14 1M103 46l-16 4M104 60l-14 1M48 16l5 13M72 16l-5 13", "#3a3640", 6), hat: `<path d="M50 10q10-12 20 0 0 14-10 24-2-12-10-24z" fill="#3a3640"/>` }),
  tuft: () => ({ hat: `<path d="M56 17q-10-14 0-22 2 8 8 10 0-8 8-8-2 12-6 20z" fill="#f2b81f"/>`, wing: `<path d="M84 128q26-2 28-20 6 24-22 34z" fill="#f2b81f"/>` }),
  comb: r => ({ back: `<g fill="#e23b3b"><circle cx="46" cy="12" r="11"/><circle cx="60" cy="5" r="13"/><circle cx="74" cy="12" r="11"/></g>`, nose: `<path d="M53 78q-5 14 3 17 8-2 5-17zM67 78q5 14-3 17-6-2-4-17z" fill="#e23b3b"/>`, wing: r.fur === "#ffffff" ? `<path d="M84 126q22-6 24-22 14 22-18 40z" fill="#fff"/>` : `<path d="M82 130q34-2 34-36 18 34-24 54z" fill="#1f6a4e"/><path d="M82 132q24 0 30-20 6 24-24 34z" fill="#f2b705"/>` }),
  bird: () => ({ hat: `<path d="M52 18Q40-2 54-10q0 8 8 12 0-10 10-10-2 16-8 26z" fill="#c92f42"/>`, wing: `<path d="M84 128q28 6 36-8-2 22-34 20z" fill="#c92f42"/>` }),
  penguin: () => ({ mark: `<path d="M60 44c8-14 34-12 34 12 0 26-18 42-34 42S26 82 26 56c0-24 26-26 34-12z" fill="#fff"/>`, tors: `<path d="M34 96q26 12 52 0l2 9q-28 13-56 0z" fill="#ef5350"/><path d="M74 104l10 26-11 3-6-26z" fill="#d63c3a"/>` }),
  trunk: (r, { mix }) => { const d = "M60 62Q57 84 63 95 71 107 82 98"; return { nose: `${ln(d, mix(r.fur, -.22), 18)}${ln(d, mix(r.fur, .04), 14.500)}${ln("M54 74h11M56 84h11M60 94l10-3", mix(r.fur, -.2), 2.200)}` }; },
  spikes: () => ({ back: `<g fill="#6b4630">${Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i - .5) / 11.500 * Math.PI, x = 60 + 44 * Math.cos(a), y = 56 + 42 * Math.sin(a), X = 60 + 66 * Math.cos(a), Y = 54 + 62 * Math.sin(a), n = [-Math.sin(a) * 11, Math.cos(a) * 11]; return `<path d="M${(x - n[0]).toFixed(1)} ${(y - n[1]).toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}L${(x + n[0]).toFixed(1)} ${(y + n[1]).toFixed(1)}z"/>`; }).join("")}</g><circle cx="60" cy="54" r="47" fill="#7d5539"/>`, wing: `<path d="M88 96l22 2-14 8 20 6-16 6 16 10-20 2 10 12-24-4z" fill="#6b4630"/><path d="M32 96l-22 2 14 8-20 6 16 6-16 10 20 2-10 12 24-4z" fill="#6b4630"/>` }),
  shell: () => ({ wing: `<ellipse cx="60" cy="116" rx="45" ry="37" fill="#5a8a3c"/><ellipse cx="60" cy="114" rx="39" ry="31" fill="#76ab4e"/>${ln("M26 104l14 6M94 104l-14 6M24 124l14-2M96 124l-14-2", "#5a8a3c", 4)}`, tors: ln("M36 112q24 8 48 0M34 126q26 8 52 0", "#b79c55", 2.500) }),
  bee: () => ({ wing: `<g class="wngs"><ellipse cx="22" cy="92" rx="25" ry="14" fill="#dff3ffd0" stroke="#a8d4ee" stroke-width="2" transform="rotate(24 22 92)"/><ellipse cx="98" cy="92" rx="25" ry="14" fill="#dff3ffd0" stroke="#a8d4ee" stroke-width="2" transform="rotate(-24 98 92)"/></g>`, hat: `${ln("M46 18Q40 0 30-4M74 18Q80 0 90-4", "#4a3524", 4)}<circle cx="29" cy="-5" r="5.500" fill="#4a3524"/><circle cx="91" cy="-5" r="5.500" fill="#4a3524"/>`, tors: `<path d="M33 110q27 10 54 0l3 10q-30 10-60 0zM30 129q30 10 60 0-1 8-6 11-24 8-48 0-5-3-6-11z" fill="#4a3524"/>` }),
  dragon: (r, { mix }) => ({ back: `<path d="M38 24Q26 6 34-10q4 16 16 28zM82 24q12-18 4-34-4 16-16 28z" fill="#f2c14e"/><path d="M14 50-6 40 4 60-8 68l22 4zM106 50l20-10-10 20 12 8-22 4z" fill="#3f9a6c"/>`, wing: `<path d="M40 108Q4 60-22 76q8 6 6 16 10-2 12 10 10-4 14 8 10-4 30 8z" fill="#ef8a5a"/><path d="M80 108q36-48 62-32-8 6-6 16-10-2-12 10-10-4-14 8-10-4-30 8z" fill="#ef8a5a"/>`, hat: `<path d="M50 18l10-16 10 16z" fill="#f2c14e"/>`, tors: ln("M42 112q18 6 36 0M38 126q22 7 44 0", "#a9b85e", 3) }),
  rex: () => ({ hat: `<path d="M38 18l7-12 8 9 7-14 7 14 8-9 7 12q-22-8-44 0z" fill="#4f8a30"/>`, tors: ln("M42 112q18 6 36 0M38 126q22 7 44 0", "#94ab4e", 3) }),
  robot: () => ({ back: `${ln("M60 18V-4", "#7d8ca6", 5)}<circle cx="60" cy="-9" r="8" fill="#ff6b5e"/><rect x="4" y="44" width="16" height="26" rx="6" fill="#ff9b3d"/><rect x="100" y="44" width="16" height="26" rx="6" fill="#ff9b3d"/><rect x="12" y="12" width="96" height="86" rx="24" fill="#a3b2c8"/>`, mark: `<rect x="14" y="12" width="92" height="90" fill="#c8d4e4"/><rect x="22" y="32" width="76" height="60" rx="20" fill="#e9f2fb"/>`, tors: `<rect x="44" y="104" width="32" height="22" rx="5" fill="#dfe8f5"/><circle cx="53" cy="115" r="4.500" fill="#5fd07a"/><circle cx="67" cy="115" r="4.500" fill="#ffcf3f"/>` }),
  alien: () => ({ hat: `${ln("M46 18Q42-2 32-8M74 18Q78-2 88-8", "#6cb84a", 5)}<circle cx="31" cy="-9" r="7" fill="#ffd84a"/><circle cx="89" cy="-9" r="7" fill="#ffd84a"/>`, tors: `<circle cx="60" cy="114" r="10" fill="#ffd84a"/>` }),
  ogre: () => ({ back: `<path d="M32 30Q12 18 16-4q10 14 30 20zM88 30q20-12 16-34-10 14-30 20z" fill="#f4e3b8"/>`, nose: `<path d="M50 78l3 -8 4 8zM63 78l4-8 3 8z" fill="#fff"/>`, hat: `<path d="M44 18q0-14 8-16 0 8 8 6 0-10 10-8-2 8 6 18-16-8-32 0z" fill="#4a3040"/>`, tors: `<circle cx="46" cy="108" r="4" fill="#ffffff40"/><path d="M34 128q26 9 52 0l2 6q-28 9-56 0z" fill="#d9b25a"/>` }),
  king: () => ({ hat: `<g class="crwn"><path d="M30 22 25-10l17 13L60-15 78 3l17-13-5 32Q60 10 30 22z" fill="#ffcb3b" stroke="#d99a12" stroke-width="2.500" stroke-linejoin="round"/><circle cx="60" cy="5" r="5" fill="#ef4a4a"/><circle cx="40" cy="9" r="3.500" fill="#3f8fe0"/><circle cx="80" cy="9" r="3.500" fill="#3f8fe0"/></g>`, wing: `<path d="M34 92Q14 120 16 146q44 14 88 0 2-26-18-54z" fill="#c0303f"/>`, tors: `<path d="M56 92h8v50h-8z" fill="#ffcb3b"/>` }),
  farmer: () => ({ hat: `<ellipse cx="60" cy="19" rx="58" ry="11" fill="#e2b45a"/><path d="M32 18Q34-14 60-14t28 32q-28 8-56 0z" fill="#efc774"/><path d="M32 13q28 9 56 0v7q-28 8-56 0z" fill="#b5533c"/>`, tors: `<path d="M42 110h36l6 32q-24 7-48 0z" fill="#3f6db0"/>${ln("M44 112 46 92M76 112 74 92", "#3f6db0", 6)}<circle cx="46" cy="112" r="3" fill="#ffcb3b"/><circle cx="74" cy="112" r="3" fill="#ffcb3b"/>` }),
  cook: () => ({ hat: `<g fill="#fff" stroke="#d3dbe6" stroke-width="2"><path d="M34 20V2Q14-4 24-18q8-12 22-6 14-14 28 0 14-6 22 6 10 14-10 20v18Q60 12 34 20z"/></g>`, tors: `<path d="M46 92q14 10 28 0l-4 12H50z" fill="#ef5350"/>${ln("M60 108v28", "#b9c4d2", 2)}` }),
  detective: () => ({ hat: `<ellipse cx="60" cy="20" rx="54" ry="10" fill="#6d5336"/><path d="M30 18Q32-12 48-10q12 6 24 0 16-2 18 28-30 8-60 0z" fill="#86683f"/><path d="M30 12q30 9 60 0v7q-30 8-60 0z" fill="#3a2f28"/>`, tors: `${ln("M60 94v48M52 92l8 14 8-14", "#6d5336", 3)}` }),
  doctor: () => ({ tors: `${ln("M46 92q-2 22 14 22t14-22M60 114v10", "#4a6a80", 3.500)}<circle cx="60" cy="127" r="5" fill="#8fa9bc"/><path d="M74 128h10M79 123v10" stroke="#ef5350" stroke-width="3.500"/>` }),
  judge: () => ({ tors: `<path d="M50 92h20l-4 22h-12z" fill="#fff"/>` }),
  wizard: () => ({ hat: `<ellipse cx="60" cy="19" rx="56" ry="10" fill="#2a4594"/><path d="M30 17 66-46q2 20 12 34l12 29q-30 9-60 0z" fill="#3f63c9"/><path d="M52-6l2.500 5 5.500.800-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.800z" fill="#ffd84a"/>`, nose: `<path d="M36 82q24 10 48 0-2 34-24 46-22-12-24-46z" fill="#f4f4f8"/><path d="M60 78q-14-7-20 4 12 5 20-1 8 6 20 1-6-11-20-4z" fill="#fff"/>` }),
  witch: () => ({ hat: `<ellipse cx="60" cy="19" rx="56" ry="10" fill="#56348f"/><path d="M30 17 60-44q6 22 16 34l14 27q-30 9-60 0z" fill="#7a4fc0"/><path d="M31 11q29 9 58 0l1 7q-30 9-60 0z" fill="#ffd84a"/>` }),
  hero: () => ({ wing: `<path d="M36 94Q8 120 6 150q26-10 54-6t54 6q-2-30-30-56z" fill="#d8362f"/>`, tors: `<path d="M48 104h24l-12 18z" fill="#ffd84a"/>`, face: `<path d="M20 52q18-14 40-3 22-11 40 3-2 18-20 17-14-1-20-9-6 8-20 9-18 1-20-17z" fill="#d8362f"/>` }),
  elf: () => ({ back: `<path d="M20 50-4 34 12 68zM100 50l24-16-16 34z" fill="#f6dcc0"/>`, hat: `<path d="M24 34q36-16 72 0" fill="none" stroke="#ffd84a" stroke-width="4"/><circle cx="60" cy="26" r="5" fill="#5bc0ff"/>` }),
};
const HAIR = {
  tuft: [`<path d="M50 18q-4-16 10-18-4 8 4 10 2-6 8-4-2 10-10 14z"/>`, ``],
  short: [`<path d="M14 58Q8 6 60 6t46 52q-6-22-20-28-24 8-52-2-14 10-20 30z"/>`, ``],
  side: [`<path d="M14 60Q6 8 58 5q50-1 48 55-5-20-16-29-30 4-50-9-8 18-26 38z"/>`, ``],
  fade: [`<path d="M20 40Q26 8 60 8t40 32q-14-14-40-14T20 40z"/>`, ``],
  bob: [`<path d="M13 62Q8 6 60 6t47 56q-6-20-24-32-30 10-50-4-12 14-20 36z"/>`, `<path d="M8 56Q6 2 60 2t52 54q2 28-10 38H18Q6 84 8 56z"/>`],
  long: [`<path d="M14 60Q8 7 60 6t46 54q-4-18-16-28-20 2-34-12-10 20-42 40z"/>`, `<path d="M8 58Q4 2 60 2t52 56q0 40 4 62-14 10-24-2H28q-10 12-24 2 4-22 4-62z"/>`],
  pony: [`<path d="M14 58Q8 6 60 6t46 52q-6-20-18-28-28 6-56 0-12 8-18 28z"/>`, `<path d="M84 18q42-6 36 50-2 26-16 36 4-32-12-52z"/>`],
  bun: [`<path d="M14 58Q8 7 60 7t46 51q-8-24-46-26-38 2-46 26z"/>`, `<circle cx="60" cy="0" r="17"/>`],
  curly: [`<path d="M13 58q-6-14 4-22-2-14 12-16 4-14 18-10 12-10 24 0 14-4 18 10 14 2 12 16 10 8 6 22-8-20-24-24-24 6-46 0-16 4-24 24z"/>`, `<g>${[[14, 44], [10, 64], [18, 84], [106, 44], [110, 64], [102, 84], [24, 24], [96, 24], [44, 8], [76, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17"/>`).join("")}</g>`],
};
const dress = P => { for (const k in P) RIG[k] = { lite: P[k].fur, ear: "mouse", tail: "none", ...P[k] }; };
Object.assign(PPL, KIN); dress(KIN);
{
  const rig0 = rig, shade = (c, p) => "#" + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * (1 + p)).toString(16).padStart(2, "0")).join("");
  rig = n => {
    const r = PPL[n]; let s = rig0(n); if (!r) return s; const [front, back] = HAIR[r.cut], dk = shade(r.fur, -.16);
    s = s.replace(/<g class="earB">.*?<\/g><\/g>/s, () => `<g class="${r.cut === "pony" ? "pony" : "hairK"}" fill="${r.hair}">${back}</g><g class="earB"><g class="earL"><ellipse cx="15" cy="60" rx="8" ry="10" fill="${r.fur}"/><ellipse cx="15" cy="60" rx="4" ry="6" fill="${dk}"/></g><g class="earR"><ellipse cx="105" cy="60" rx="8" ry="10" fill="${r.fur}"/><ellipse cx="105" cy="60" rx="4" ry="6" fill="${dk}"/></g></g>`)
      .replace(/<path d="M60 60c17 0 27 7[^>]*>/, () => r.beard ? `<path d="M16 60q2 38 44 38t44-38q-6 14-18 12-26-10-52 0-12 2-18-12z" fill="${r.hair}" opacity=".9"/>` : "")
      .replace(/<ellipse cx="60" cy="69" rx="5.500"[^>]*><ellipse[^>]*>/, `<ellipse class="bump" cx="60" cy="68" rx="0" ry="6" fill="${shade(r.fur, -.05)}"/><path class="nz" d="M56 68q4 5 8 0" fill="none" stroke="${dk}" stroke-width="3.200" stroke-linecap="round"/>`)
      .replace('<g class="earF">', m => (r.cut === "tuft" ? "" : `<g clip-path="url(#${s.match(/clipPath id="(\w+)"/)[1]})"><path class="hairS" d="M-60-10h78q9 40-1 110h-77z" fill="${r.hair}" transform="translate(-20 0)"/></g>`) + m).replace('<g class="faceD">', `<g class="hair" fill="${r.hair}">${front}</g><g class="faceD">`);
    const leg = shade(r.fur, -.1); s = s.replace(/(<path class="leg[LR]"[^>]*stroke=")[^"]*/g, `$1${r.leg}`).replace(/(<ellipse class="f[LR]"[^>]*fill=")[^"]*/g, `$1#33261f`).replace(/(-31-5-31-16c0-12 5-42 31-42z" fill="[^"]*"\/><path d="M36 138[^>]*fill=")[^"]*/, `$1${r.leg}`);
    const extra = (r.tie ? `<path d="M56 94h8l-2 6 5 24-7 8-7-8 5-24z" fill="${r.tie}"/>` : "") + (r.apron ? `<path d="M44 102h32l8 38q-24 8-48 0z" fill="${r.apron}"/><path d="M46 104 50 92M74 104l-4-12" stroke="${r.apron}" stroke-width="4"/>` : "") + (r.coat ? `<path d="M60 92v52M52 92l8 16 8-16" fill="none" stroke="#9fb6c8" stroke-width="2.500"/><rect x="68" y="116" width="11" height="9" rx="2" fill="#7db7d8"/>` : "");
    return extra ? s.replace(/(<g class="tors">.*?)(<\/g>)/s, `$1${extra}$2`) : s;
  };
}
