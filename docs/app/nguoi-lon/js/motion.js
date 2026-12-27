/* Motion: every character moves by springs and real steps, not by looping keyframes.
   A puppet reads the classes of its holder (talk, happy, sad, shock, mad, sleep, wave, dance, hop…), so stories only say what happens. */
const Sp = (v = 0, k = 120, d = 14) => ({ v, t: v, u: 0, k, d });
const step = (s, dt) => { s.u += ((s.t - s.v) * s.k - s.u * s.d) * dt; s.v += s.u * dt; return s.v; };
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), SIN = Math.sin, D2R = Math.PI / 180;
const calm = matchMedia("(prefers-reduced-motion:reduce)");
/* how pictures travel */
const VEH = /^(automobile|racing-car|bus|minibus|delivery-truck|pickup-truck|tractor|locomotive|bicycle|sled|skateboard|shopping-cart|police-car|taxi)$/, SAIL = /^(ship|sailboat|canoe)$/, AIRY = /airplane|rocket|kite|comet|cloud|butterfly|honeybee|^bird$|^bat$|eagle|feather|leaf|ghost|lady-beetle|mosquito|^fly$|balloon|dragon|shooting-star|bubbles/, ROLLS = /^(red-apple|tangerine|baseball|basketball|soccer-ball|tennis|coin|yo-yo|yarn|wheel|cookie|bagel|potato|egg|snowball|black-circle|red-circle|blue-circle)$/, SWIM = /fish|shark|whale|dolphin|octopus|lobster/;
const LIVE = /^(cat|dog|dog-face|cow|pig|chicken|rooster|baby-chick|hatching-chick|duck|goat|ewe|horse|rabbit|fox|bear|panda|lion|tiger|monkey|kangaroo|elephant|giraffe|zebra|mouse|mouse-face|rat|hamster|hedgehog|frog|snake|snail|spider|ant|ants|crab|beetle|turtle|penguin|ox|deer|unicorn|t-rex|sauropod|alien|robot|troll|ogre|snowman|chipmunk|owl|eagle|bird|honeybee|bat|butterfly|lady-beetle|dragon|fish|shark|whale|spouting-whale|dolphin|octopus|lobster|ghost|person.*|man.*|woman.*|boy|girl|baby|child|prince|princess|teacher|farmer|cook|judge|detective|health-worker|police-officer|rescue-worker.*|cowboy.*)$/;
const PEOPLE = /^(person|man|woman|boy|girl|baby|child|prince|princess|teacher|farmer|cook|judge|detective|health|police|rescue|robot|alien|ghost|snowman|troll|ogre|panda|bear|owl|mouse-face|dog-face|monkey|frog)/;
/* jump: crouch, fly in an arc, land and squash */
const jumpAt = (t, H, air = .44) => { const c = .13; if (t < 0) return [0, 0]; if (t < c) return [0, -.13 * SIN(t / c * Math.PI / 2)]; const u = (t - c) / air; if (u < 1) return [H * 4 * u * (1 - u), .1 * Math.abs(1 - 2 * u)]; const w = (t - c - air) / .2; return w < 1 ? [0, -.14 * SIN(w * Math.PI)] : [0, 0]; }, JT = .13 + .44 + .16;

class Puppet {
  constructor(svg) {
    svg.dataset.m = 1; this.svg = svg; const q = s => svg.querySelector(s), k = (...a) => Sp(...a); this.n = svg.dataset.n; this.r = RIG[this.n];
    this.e = Object.fromEntries(["shd", "bod", "tors", "tail", "head", "earz", "earL", "earR", "face", "mzA", "mzB", "eyL", "eyR", "puL", "puR", "chL", "chR", "legL", "legR", "fL", "fR", "aL", "aR", "hL", "hR", "m-smile", "m-sad", "m-o", "m-open", "m-jaw", "brow", "tear", "zz"].map(x => [x, q("." + x)])); this.lids = [...svg.querySelectorAll(".lid")];
    this.turn = k(0, 60, 13); this.pitch = k(0, 70, 13); this.lean = k(0, 90, 11); this.tilt = k(0, 70, 12); this.sq = k(0, 260, 17); this.dx = k(0, 60, 13); this.hy = k(0, 120, 12); this.px = k(0, 300, 30); this.py = k(0, 300, 30); this.eL = k(0, 90, 7); this.eR = k(0, 90, 7); this.tl = k(0, 50, 5); this.flipT = k(1, 90, 14);
    this.th = [k(28, 95, 13), k(28, 95, 13)]; this.ln = [k(31, 110, 16), k(31, 110, 16)]; this.bend = [k(10, 90, 14), k(10, 90, 14)]; this.open = k(0, 420, 32); this.up = [k(0, 200, 22), k(0, 200, 22)]; this.fx = [k(0, 160, 20), k(0, 160, 20)];
    this.t = rnd(0, 9); this.ph = 0; this.blink = rnd(.4, 3); this.look = 0; this.lookT = 0; this.gest = 0; this.st = ""; this.t0 = this.t; this.nod = 9; this.nodT = rnd(1.5, 4); this.seed = Math.random(); this.v = 0; this.shown = {}; this.alt = Math.random() < .5 ? 0 : 1;
  }
  show(n, on) { const e = this.e[n]; if (e && this.shown[n] !== on) { this.shown[n] = on; e.style.display = on ? "inline" : "none"; } }
  arm(i, th, ln = 30, b = 10) { this.th[i].t = th; this.ln[i].t = ln; this.bend[i].t = b; }
  tick(dt, W) {
    const ac = this.ac ||= this.svg.closest(".ac") || this.svg.parentElement; if (!ac) return; const c = ac.classList, a = ac.actor, has = n => c.contains(n); this.t += dt; const t = this.t, e = this.e;
    const talk = has("talk"), mood = ["sleep", "sad", "mad", "shock", "happy", "dance", "wave"].find(has) || "", body = ["hop", "spin", "shake"].find(has) || "", key = mood + body; if (key !== this.st) { this.st = key; this.t0 = t; if (mood === "shock") { this.sq.u += 2.4; this.lean.u -= 60; } } const s = t - this.t0;
    let y = 0, sq = 0, spin = 1, dxT = 0, lean = 0, tilt = 0, pitch = 0, head = 0, foot = [[0, 0], [0, 0]], open = 0;
    /* --- where to look --- */
    const v = a ? a.vx || 0 : 0, ax = a ? a.x : 50, focus = a && a.scene ? a.scene.focus(a, talk) : null; let turn = 0, lk = 0;
    if (Math.abs(v) > 2) turn = clamp(v / 18, -1, 1); else if (focus != null) { turn = clamp((focus - ax) / 34, -.72, .72); if (Math.abs(turn) < .3) turn = Math.sign(turn || 1) * .3; }
    if (talk && focus != null && SIN(t * .9 + this.seed * 6) > .55) turn *= .25; // now and then tell it to the child
    if ((this.lookT -= dt) < 0) { this.lookT = rnd(.9, 3.2); this.look = Math.random() < .45 ? 0 : rnd(-1, 1); this.lookY = rnd(-.6, .6); if (!focus) this.idleTurn = Math.random() < .5 ? 0 : rnd(-.35, .35); } if (focus == null && Math.abs(v) < 2) turn = this.idleTurn || 0; lk = turn * 1.2 + this.look * .45;
    /* --- walking: the feet are planted while the body passes over them --- */
    const sp = Math.abs(v), moving = sp > 1.2;
    if (moving) {
      const pxu = (W || 1) / 120, A = clamp(8 + sp * .28, 9, 17), vr = sp * (a.pxp || 3) / pxu; this.ph += vr / (4 * A) * Math.PI * 2 * dt; const dir = Math.sign(v), run = clamp((sp - 14) / 20, 0, 1);
      foot = [0, Math.PI].map(o => { const p = (this.ph + o) % (2 * Math.PI) / Math.PI; return p < 1 ? [dir * A * (1 - 2 * p), 0] : [dir * A * (-1 + 2 * (p - 1)), SIN((p - 1) * Math.PI) * (8 + 6 * run)]; });
      y += (3 + 4 * run) * (.5 + .5 * Math.cos(this.ph * 2 + Math.PI)); lean = dir * (3 + 6 * run) + clamp((a.acc || 0) * .12, -7, 7); tilt = -dir * 2 + 2.4 * SIN(this.ph); sq = .025 * Math.cos(this.ph * 2);
      const sw = SIN(this.ph) * (22 + 14 * run) * dir; this.arm(0, 16 - sw, 29, 9 + 5 * run); this.arm(1, 16 + sw, 29, 9 + 5 * run);
    }
    /* --- standing alive --- */
    const br = SIN(t * 2.1 + this.seed * 9); if (!moving) { sq += .011 * br; dxT = 2.2 * SIN(t * .7 + this.seed * 20); lean = -dxT * .45; tilt += 1.6 * SIN(t * .53 + this.seed * 11); this.arm(0, 27 + br * 1.6, 31); this.arm(1, 27 - br * 1.6, 31); }
    /* --- feelings --- */
    if (mood === "happy") { const n = s / JT | 0; if (n < 2 && !moving) { const j = jumpAt(s - n * JT, 30 - n * 8); y += j[0]; sq += j[1]; } const w = SIN(t * 11) * 9; if (s < 2.6) { this.arm(0, 120 + w, 34, 9); this.arm(1, 120 - w, 34, 9); } pitch = -2; tilt += 4 * SIN(t * 5); open = .75; }
    else if (mood === "dance") { const b = t * 5.4 + this.alt * Math.PI, k = SIN(b), half = (b / (Math.PI * 4) | 0) % 2; dxT = 6 * k; lean = 6 * k; tilt = -7 * SIN(b - .5); y += 5 * Math.abs(SIN(b)); sq += .05 * Math.cos(b * 2); foot = [[0, Math.max(0, k) * 7], [0, Math.max(0, -k) * 7]]; if (half ^ this.alt) { this.arm(0, 85 + 48 * k, 29, 12); this.arm(1, 85 - 48 * k, 29, 12); } else { this.arm(0, 60 + 25 * SIN(b * 2), 24, 14); this.arm(1, 60 + 25 * SIN(b * 2 + 2.4), 24, 14); } turn = .45 * SIN(b * .5); open = .55; }
    else if (mood === "sad") { pitch = 6; lk *= .3; tilt = 4 * (this.alt ? 1 : -1) + 1.5 * SIN(t * 1.3); head = 4; this.arm(0, 7, 32, 4); this.arm(1, 7, 32, 4); sq -= .035; y -= 0; if (s % 2.6 < .5) sq += .03 * SIN(s % 2.6 / .5 * Math.PI * 2); }
    else if (mood === "shock") { if (s < JT && !moving) { const j = jumpAt(s, 17, .3); y += j[0]; } this.arm(0, 118, 30, 12); this.arm(1, 118, 30, 12); pitch = -4; dxT = s < 1.4 ? SIN(t * 46) * 1.1 : 0; lk = turn; }
    else if (mood === "mad") { this.arm(0, 14, 23, 21); this.arm(1, 14, 23, 21); lean += Math.sign(turn || 1) * 4; pitch = 2.5; tilt = s < 1.3 ? 7 * SIN(s * 13) : 2 * SIN(t * 3); const st = s * 2.4 % 1; if (!moving && s < 2.6) foot[1] = [0, st < .5 ? SIN(st * 2 * Math.PI) * 8 : 0]; }
    else if (mood === "sleep") { const b = SIN(t * 1.5); tilt = 10 + 1.5 * b; head = 4 + b; pitch = 3; sq = .02 * b; this.arm(0, 9, 31, 5); this.arm(1, 9, 31, 5); turn = 0; dxT = 0; lean = 2; }
    else if (mood === "wave") { this.arm(1, 119 + 17 * SIN(t * 12), 36, 6); lean = -3; tilt = 5; turn = 0; lk = 0; open = .6; }
    /* --- speaking: the mouth follows the sound, the hands help the words --- */
    let lv = 0; if (talk) {
      lv = A.level(); if (lv < 0) lv = Math.max(0, SIN(t * 17) * .5 + SIN(t * 7.3) * .5); open = clamp(.1 + lv * 1.15, .1, 1); if (lv > .5 && t - (this.beatT || 0) > .32) { this.beatT = t; this.pitch.u += 26; this.hy.u += 18; }
      if (!mood || mood === "happy" && s > 1.6) { if (t > this.gest) { this.gest = t + rnd(.7, 1.5); this.pose = Math.random() * 6 | 0; } const d = turn >= 0 ? 1 : 0, o = 1 - d, w = 5 * SIN(t * 6); if (!moving) [() => this.arm(d, 78 + w, 26, 12), () => { this.arm(0, 52 + w, 25, 13); this.arm(1, 52 - w, 25, 13); }, () => this.arm(d, 128 + w, 27, 9), () => this.arm(o, -22, 22, 17), () => { this.arm(0, 70 + w, 28, 12); this.arm(1, 70 + w, 28, 12); }, () => { }][this.pose || 0](); lean += turn * 2.5; }
    } else if (a && a.scene && a.scene.talker && !mood && !moving) { if ((this.nodT -= dt) < 0) { this.nodT = rnd(2, 4.5); this.nod = 0; } if (this.nod < .9) { this.nod += dt; pitch += 3.2 * Math.max(0, SIN(this.nod * 14)); } }
    /* --- whole body actions --- */
    if (body === "hop" && !moving) { const n = s / JT | 0; if (n < 3) { const j = jumpAt(s - n * JT, 27 - 5 * n); y += j[0]; sq += j[1]; if (j[0] > 1) { this.arm(0, 88, 29, 10); this.arm(1, 88, 29, 10); } } }
    if (body === "spin" && s < 1.5) { spin = Math.cos(s / 1.5 * Math.PI * 4); if (Math.abs(spin) < .08) spin = .08 * (Math.sign(spin) || 1); y += 5 * Math.abs(SIN(s * 8)); this.arm(0, 95, 29, 6); this.arm(1, 95, 29, 6); }
    if (body === "shake" && s < 1) { dxT = 5 * SIN(s * 30) * (1 - s); tilt = 8 * SIN(s * 30 - 1) * (1 - s); this.arm(0, 40, 28); this.arm(1, 40, 28); }
    if (has("fly")) { y += 26 + 9 * SIN(t * 3.2); const f = SIN(t * 9); this.arm(0, 95 + 24 * f, 31, 5); this.arm(1, 95 + 24 * f, 31, 5); foot = [[-3, -3 + 2 * SIN(t * 5)], [3, -3 - 2 * SIN(t * 5)]]; }
    if (calm.matches) { y *= .3; dxT *= .3; }
    /* --- springs --- */
    const T = this; T.turn.t = turn; T.pitch.t = pitch; T.lean.t = lean; T.tilt.t = tilt; T.dx.t = dxT; T.hy.t = head; T.sq.t = sq; T.open.t = open; const lx = clamp(lk, -1, 1) * 3.4, ly = mood === "sad" ? 2.6 : (T.lookY || 0) * 1.4; T.px.t = lx; T.py.t = ly;
    const hv = T.tilt.u + T.lean.u * .8 + T.turn.u * 14; T.eL.t = clamp(-hv * .09 - (y - (T.y0 || 0)) / dt * .02, -26, 26); T.eR.t = clamp(-hv * .09 + (y - (T.y0 || 0)) / dt * .02, -26, 26); T.y0 = y; T.tl.t = 7 * SIN(t * (mood === "happy" || mood === "dance" ? 9 : 2.3) + T.seed * 5) - T.lean.u * .12; T.flipT.t = T.turn.v > .38 ? -1 : T.turn.v < -.1 ? 1 : T.flipT.t;
    [T.turn, T.pitch, T.lean, T.tilt, T.sq, T.dx, T.hy, T.px, T.py, T.eL, T.eR, T.tl, T.flipT, T.open, ...T.th, ...T.ln, ...T.bend].forEach(z => step(z, dt)); [0, 1].forEach(i => { T.fx[i].t = foot[i][0]; T.up[i].t = foot[i][1]; if (moving) { T.fx[i].v = foot[i][0]; T.up[i].v = foot[i][1]; T.fx[i].u = T.up[i].u = 0; } else { step(T.fx[i], dt); step(T.up[i], dt); } });
    /* --- draw --- */
    const f = x => x.toFixed(2), at = (n, x) => e[n] && e[n].setAttribute("transform", x), u = T.turn.v, S = T.sq.v, air = y > 1 ? y : 0;
    at("shd", `translate(${f(60 + T.dx.v * .5)} 156) scale(${f(1 - Math.min(.5, air / 70))} 1)`); at("bod", `translate(${f(60 + T.dx.v)} ${f(150 - y)}) rotate(${f(T.lean.v)}) scale(${f((1 - S * .9) * spin)} ${f(1 + S)}) translate(-60 -150)`);
    ["L", "R"].forEach((q, i) => { const hx = 60 + T.dx.v + (i ? 13 : -13) * (1 - .25 * Math.abs(u)) + u * 1.5, gx = 60 + (i ? 14 : -14) * (1 - .3 * Math.abs(u)) + T.fx[i].v + T.dx.v * (air ? 1 : .15), gy = 150 - T.up[i].v - air, hy = 138 - y; e["leg" + q].setAttribute("d", `M${f(hx)} ${f(hy)}Q${f((hx + gx) / 2 + u * 3 * (T.up[i].v > 1 ? 1 : 0))} ${f((hy + gy) / 2)} ${f(gx)} ${f(gy - 3)}`); at("f" + q, `translate(${f(gx + u * 3)} ${f(gy)}) rotate(${f(clamp(T.up[i].v * -1.2 * Math.sign(v || u), -18, 18))}) scale(${f(1 - .12 * Math.abs(u))} 1)`); });
    ["L", "R"].forEach((q, i) => { const s1 = i ? 1 : -1, sx = 60 + s1 * 23.5 * (1 - .16 * Math.abs(u)) + u * 2.5, sy = 105, a0 = T.th[i].v * D2R, l = T.ln[i].v, hx = sx + s1 * l * SIN(a0), hy = sy + l * Math.cos(a0), b = T.bend[i].v * Math.cos(clamp(a0 * 1.08, -1, 2.7)), cx = (sx + hx) / 2 + s1 * Math.cos(a0) * b, cy = (sy + hy) / 2 - SIN(a0) * b; e["a" + q].setAttribute("d", `M${f(sx)} ${sy}Q${f(cx)} ${f(cy)} ${f(hx)} ${f(hy)}`); e["h" + q].setAttribute("cx", f(hx + s1 * SIN(a0) * 2)); e["h" + q].setAttribute("cy", f(hy + Math.cos(a0) * 2)); });
    at("tail", `translate(60 0) scale(${f(T.flipT.v || .01)} 1) translate(-60 0) rotate(${f(T.tl.v)} 84 136)`); at("head", `translate(${f(u * 2.5)} ${f(T.hy.v)}) rotate(${f(T.tilt.v)} 60 92)`);
    const big = T.r.ear === "frog" ? 7 : T.r.beak ? 7 : 10, fx = u * big, p = T.pitch.v; at("earz", T.r.ear === "frog" ? `translate(${f(fx)} ${f(p * .5)})` : `translate(${f(-u * 4)} ${f(-p * .4)})`); at("earL", `rotate(${f(T.eL.v)} 34 40)`); at("earR", `rotate(${f(T.eR.v)} 86 40)`);
    at("face", `translate(${f(fx)} ${f(p)})`); const mz = `translate(${f(fx * 1.35)} ${f(p * 1.3)})`; at("mzA", mz); at("mzB", mz);
    if ((T.blink -= dt) < -.13) T.blink = Math.random() < .16 ? .1 : rnd(1.8, 5.2); const cl = mood === "shock" ? 1.16 : T.blink < 0 ? .08 : 1 - .12 * Math.max(0, p / 6), pu = mood === "shock" ? .78 : 1, ey = T.r.ear === "frog" ? 25 : 54, ex = T.r.ear === "frog" ? 24 : 19;
    [["L", -1], ["R", 1]].forEach(([q, s1]) => { const X = 60 + s1 * ex; at("ey" + q, `translate(${X} ${ey}) scale(${f((1 - .16 * Math.max(0, s1 * u)) * (cl > 1 ? cl : 1))} ${f(cl)}) translate(${-X} ${-ey})`); at("pu" + q, `translate(${f(T.px.v + X * (1 - pu))} ${f(T.py.v + ey * (1 - pu))}) scale(${pu})`); e["ch" + q] && e["ch" + q].setAttribute("opacity", f(.45 * clamp(1 - 1.1 * s1 * u, 0, 1))); });
    const sl = mood === "sleep", o = T.open.v, isO = mood === "shock" && !talk, sadM = (mood === "sad" || mood === "mad") && !talk, op = !isO && !sadM && !sl && o > .14; T.show("m-open", op); T.show("m-o", isO); T.show("m-sad", sadM); T.show("m-smile", !op && !isO && !sadM); T.show("brow", mood === "mad"); T.show("tear", mood === "sad"); T.show("zz", sl); if (T.sl !== sl) { T.sl = sl; T.lids.forEach(x => x.style.display = sl ? "inline" : "none"); T.e.eyL.style.display = T.e.eyR.style.display = sl ? "none" : "inline"; }
    if (op && e["m-open"]) { const my = T.r.wide ? 59 : T.r.snout ? 79 : 76; at("m-open", `translate(60 ${my}) scale(${f(1.06 - .22 * o + .1 * SIN(t * 9) * (talk ? 1 : 0))} ${f(clamp(o, .14, 1.05))}) translate(-60 ${-my})`); } if (e["m-jaw"]) at("m-jaw", `translate(0 ${f(5.5 * clamp(o, 0, 1))})`);
  }
}

/* pictures: animals trot, birds glide, cars roll, balls turn, dropped things bounce */
class Prop {
  constructor(a) { this.a = a; this.t = rnd(0, 9); this.seed = Math.random(); this.rot = Sp(0, 90, 10); this.sq = Sp(0, 240, 15); this.y = Sp(0, 160, 18); this.roll = 0; this.ph = 0; this.st = ""; this.t0 = 0; const n = a.name; this.k = a.kind === "L" ? "live" : a.kind === "W" ? "sign" : VEH.test(n) ? "car" : SAIL.test(n) ? "sail" : SWIM.test(n) ? "swim" : AIRY.test(n) ? "air" : ROLLS.test(n) ? "ball" : LIVE.test(n) ? "live" : "obj"; this.live = this.k === "live" || LIVE.test(n); }
  tick(dt) {
    const a = this.a, c = a.el.classList, el = this.el ||= a.el.querySelector(".an").firstElementChild; if (!el) return; this.t += dt; const t = this.t, key = ["hop", "spin", "shake", "dance", "fly", "shock", "happy", "sad", "mad", "sleep", "wave", "shrink", "pop"].find(n => c.contains(n)) || ""; if (key !== this.st) { this.st = key; this.t0 = t; if (key === "pop") this.sq.u += 3; } const s = t - this.t0, v = a.vx || 0, sp = Math.hypot(v, a.vy || 0), k = this.k;
    let y = 0, x = 0, r = 0, sq = 0, scl = 1, talk = c.contains("talk"); const flip = c.contains("flip") ? -1 : 1, mv = sp > 1.5;
    if (mv) { const dir = Math.sign(v) * flip; if (k === "live") { this.ph += sp * .22 * dt; const p = this.ph % 1, j = SIN(p * Math.PI); y = 9 * j; r = (4 - 9 * p) * dir * .8; sq = .07 * (j - .45); } else if (k === "ball") { this.roll += v * 6.5 * dt; } else if (k === "car") { y = Math.abs(SIN(t * 21)) * .9; r = clamp((a.acc || 0) * -.05, -5, 5) * flip; } else if (k === "sail" || k === "swim") { y = 2.5 * SIN(t * 4); r = 4 * SIN(t * 4 - 1); } else if (k === "air") { y = 4 * SIN(t * 5); r = clamp(v * .5, -14, 14) * flip * (/balloon|cloud/.test(a.name) ? .2 : 1) ; } else if (k === "obj") r = clamp(-(a.acc || 0) * .09, -10, 10) * flip; }
    else if (this.live) { const b = SIN(t * 2.4 + this.seed * 9); sq = .014 * b; r = 1.2 * SIN(t * .8 + this.seed * 7); if (k === "swim" || k === "air" && a.y != null) { y = 4 * SIN(t * 2.2 + this.seed * 6); r = 3 * SIN(t * 1.7); } } else if (k === "sail") { y = 1.6 * SIN(t * 1.8); r = 2.5 * SIN(t * 1.3); } else if (k === "air" && a.y != null) { y = 3 * SIN(t * 1.6 + this.seed * 6); }
    if (talk) { const l = A.level(), q = l < 0 ? Math.max(0, SIN(t * 16)) * .7 : l; sq += .075 * q; r += 3 * SIN(t * 4.6); }
    if (key === "hop" || key === "happy") { const n = s / JT | 0; if (n < 3) { const j = jumpAt(s - n * JT, 26 - 6 * n); y += j[0]; sq += j[1]; } } else if (key === "shock") { if (s < JT) { const j = jumpAt(s, 24, .32); y += j[0]; sq += j[1]; } }
    else if (key === "spin" && s < 1.4) { const u = s / 1.4, z = u * u * (3 - 2 * u); r += 720 * z; } else if ((key === "shake" || key === "mad" || key === "wave") && s < 1.1) { const q = 1 - s / 1.1; x = 5 * SIN(s * 34) * q; r += 5 * SIN(s * 34 + .6) * q; }
    else if (key === "dance") { const b = t * 5.4 + (this.seed > .5 ? Math.PI : 0); r += 8 * SIN(b); x = 3.5 * SIN(b); y += 7 * Math.abs(SIN(b)); sq += .06 * Math.cos(b * 2); } else if (key === "fly") { y += 9 + 9 * SIN(t * 3.2); r += 6 * SIN(t * 3.2 - .8); } else if (key === "sad") { sq -= .06; r -= 7; } else if (key === "sleep") { sq = .035 * SIN(t * 1.5) - .03; r += 5; } else if (key === "shrink") { scl = Math.max(.35, 1 - s * .7); }
    if (calm.matches) { y *= .4; r *= .4; } this.rot.t = Math.abs(r) > 40 ? this.rot.v : r; this.sq.t = sq; this.y.t = y; step(this.rot, dt); step(this.sq, dt); const R = Math.abs(r) > 40 ? r : this.rot.v, Y = y; if (a.land) { this.sq.u -= a.land; a.land = 0; }
    const S = this.sq.v, mid = a.y != null || Math.abs(R) > 40 || k === "ball"; el.style.transformOrigin = mid ? "50% 50%" : "50% 96%"; el.style.transform = `translate(${x.toFixed(2)}%,${(-Y).toFixed(2)}%) rotate(${(R + this.roll * flip).toFixed(2)}deg) scale(${(scl * (1 - S)).toFixed(3)},${(scl * (1 + S)).toFixed(3)})`;
  }
}

/* one clock for everything on screen */
const Motion = {
  rigs: new Set, scenes: new Set, last: 0, on: false,
  add(r) { if (r.dataset.m) return; const p = new Puppet(r); this.rigs.add(p); const ac = r.closest(".ac"); if (ac && ac.actor) ac.actor.pup = p; this.go(); }, go() { if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(t => this.frame(t)); } },
  frame(now) {
    let dt = Math.min(.05, Math.max(.001, (now - this.last) / 1000)); this.last = now; const still = document.querySelector(".still");
    try { const n = dt > .02 ? 2 : 1; for (let i = 0; i < n; i++) { for (const s of this.scenes) if (!still || !still.contains(s.el)) s.tick(dt / n); } for (const p of this.rigs) { if (!p.svg.isConnected) { this.rigs.delete(p); continue; } if (still && still.contains(p.svg)) continue; if (p.w == null || (p.wc = (p.wc || 0) + 1) > 40) { p.wc = 0; p.w = p.svg.getBoundingClientRect().width / ((p.svg.closest(".ac")?.actor?.scene?.cam?.s.v) || 1); } if (!p.w) continue; for (let i = 0; i < n; i++) p.tick(dt / n, p.w); } } catch (e) { console.error(e); }
    if (this.rigs.size || this.scenes.size) requestAnimationFrame(t => this.frame(t)); else this.on = false;
  },
};
new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches(".rig")) Motion.add(n); n.querySelectorAll && n.querySelectorAll(".rig:not([data-m])").forEach(r => Motion.add(r)); } }).observe(document.documentElement, { childList: true, subtree: true });
