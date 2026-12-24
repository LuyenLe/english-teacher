#!/usr/bin/env python3
"""Build the learner font from our own pen strokes (tools/content-authoring/letterforms.py). Needs fonttools (MIT), shapely and svgpathtools-free code only.
Usage: make_font.py   -> apps/web/src/fonts/et-print.woff2"""
import math, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "content-authoring"))
from letterforms import STROKES, EXTRA
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from shapely.geometry import LineString
from shapely.ops import unary_union

W, SCALE, BASE = 11.5, 7.0, 100


def flatten(d):
    tok = re.findall(r"[MLCA]|-?\d+\.?\d*", d); i, pts, cur, cmd = 0, [], (0, 0), None
    def num():
        nonlocal i; i += 1; return float(tok[i - 1])
    while i < len(tok):
        if tok[i] in "MLCA":
            cmd = tok[i]; i += 1
        if cmd in "ML":
            cur = (num(), num()); pts.append(cur)
        elif cmd == "C":
            a, b, c = (num(), num()), (num(), num()), (num(), num())
            for k in range(1, 25):
                t = k / 24; u = 1 - t
                pts.append(tuple(u**3 * cur[q] + 3 * u * u * t * a[q] + 3 * u * t * t * b[q] + t**3 * c[q] for q in (0, 1)))
            cur = c
        else:
            rx, ry, _, large, sweep, x, y = (num() for _ in range(7)); x0, y0 = cur
            dx, dy = (x0 - x) / 2, (y0 - y) / 2; lam = (dx / rx) ** 2 + (dy / ry) ** 2
            if lam > 1: rx *= math.sqrt(lam); ry *= math.sqrt(lam)
            k = math.sqrt(max(0, (rx * ry) ** 2 - (rx * dy) ** 2 - (ry * dx) ** 2) / ((rx * dy) ** 2 + (ry * dx) ** 2)) * (1 if large != sweep else -1)
            cxp, cyp = k * rx * dy / ry, -k * ry * dx / rx; cx, cy = cxp + (x0 + x) / 2, cyp + (y0 + y) / 2
            a0 = math.atan2((dy - cyp) / ry, (dx - cxp) / rx); a1 = math.atan2((-dy - cyp) / ry, (-dx - cxp) / rx); da = a1 - a0
            if sweep and da < 0: da += 2 * math.pi
            if not sweep and da > 0: da -= 2 * math.pi
            for s in range(1, 41): pts.append((cx + rx * math.cos(a0 + da * s / 40), cy + ry * math.sin(a0 + da * s / 40)))
            cur = (x, y)
    return pts


OPEN = set("vwxyzkftrVWXYAKTLP7/")
def side(ch): return 9 if ch in OPEN else 11 if ch in "aceogqdsbpCDGOQS0689" else 13.5

glyphs, metrics, cmap = {}, {}, {32: "space"}
pen = TTGlyphPen(None); glyphs[".notdef"] = pen.glyph(); metrics[".notdef"] = (400, 0); glyphs["space"] = TTGlyphPen(None).glyph(); metrics["space"] = (300, 0)
for ch, (width, strokes) in {**STROKES, **EXTRA}.items():
    sb = side(ch)
    shape = unary_union([LineString(p if len(set(p)) > 1 else [p[0], (p[0][0], p[0][1] + .1)]).buffer((W + (4 if len(p) == 2 and math.dist(*p) < 2 else 0)) / 2, quad_segs=10) for p in map(flatten, strokes)]).simplify(0.06)
    pen = TTGlyphPen(None)
    for poly in getattr(shape, "geoms", [shape]):
        for ring, cw in [(poly.exterior, True), *((r, False) for r in poly.interiors)]:
            pts = [(round((x + sb) * SCALE), round((BASE - y) * SCALE)) for x, y in ring.coords[:-1]]
            area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))
            if (area < 0) != cw: pts.reverse()
            pen.moveTo(pts[0]); [pen.lineTo(q) for q in pts[1:]]; pen.closePath()
    name = f"uni{ord(ch):04X}"; glyphs[name] = pen.glyph(); cmap[ord(ch)] = name; metrics[name] = (round((width + 2 * sb) * SCALE), 0)
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(list(glyphs)); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
g = fb.font["glyf"]; fb.setupHorizontalMetrics({n: (a, g[n].xMin if g[n].numberOfContours else 0) for n, (a, _) in metrics.items()})
fb.setupHorizontalHeader(ascent=800, descent=-360); fb.setupNameTable({"familyName": "ET Print Draft", "styleName": "Regular"}); fb.setupOS2(sTypoAscender=800, sTypoDescender=-360, usWinAscent=800, usWinDescent=360, sxHeight=406, sCapHeight=700); fb.setupPost()
out = os.path.join(ROOT, "apps/web/src/fonts/et-print.woff2"); os.makedirs(os.path.dirname(out), exist_ok=True); fb.font.flavor = "woff2"; fb.save(out); print(out, os.path.getsize(out), "bytes", len(glyphs), "glyphs")
