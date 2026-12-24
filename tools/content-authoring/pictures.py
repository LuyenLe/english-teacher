"""Own drawings (draft) that show the MEANING of a word. The app shows a picture only after the learner has read or spelled the word,
so a picture can never replace decoding. Style: flat shapes, one ink outline, no text, no faces of real people.
"""
INK = "#22306b"
Y, B, R, G, O, P, W, N, S, K = "#ffc93c", "#5b9bea", "#ef6a5a", "#58b98a", "#f59a4a", "#f3a6c1", "#ffffff", "#a9744b", "#b9c3d6", "#4b5168"


def p(d, f="none", w=4): return f'<path d="{d}" fill="{f}" stroke-width="{w}"/>'
def c(x, y, r, f=W): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>'
def e(x, y, a, b, f=W): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}"/>'
def r(x, y, w, h, f=W, q=4): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{q}" fill="{f}"/>'
def dot(x, y, q=2.6): return f'<circle cx="{x}" cy="{y}" r="{q}" fill="{INK}" stroke="none"/>'


def animal(body, ears, nose=K, extra=""):
    return ears + c(50, 52, 30, body) + dot(39, 47) + dot(61, 47) + e(50, 58, 4, 3, nose) + p("M50 61 Q44 70 38 65 M50 61 Q56 70 62 65") + extra


PICTURES = {
    "cat": animal(O, p("M24 38 L26 12 L44 25 Z", O) + p("M76 38 L74 12 L56 25 Z", O), P, p("M30 58 L12 54 M30 63 L12 66 M70 58 L88 54 M70 63 L88 66", w=3)),
    "dog": c(50, 50, 28, N) + e(23, 46, 9, 20, K) + e(77, 46, 9, 20, K) + dot(40, 44) + dot(60, 44) + e(50, 60, 14, 11, W) + e(50, 55, 5, 4, K) + p("M50 59 L50 66"),
    "pig": animal(P, p("M26 34 L26 14 L42 25 Z", P) + p("M74 34 L74 14 L58 25 Z", P), P, e(50, 58, 12, 9, P) + dot(46, 58) + dot(54, 58)),
    "fox": p("M20 16 L40 28 L60 28 L80 16 L82 50 L50 86 L18 50 Z", O) + p("M18 50 L50 86 L82 50 Q64 52 50 70 Q36 52 18 50 Z", W) + dot(38, 46) + dot(62, 46) + c(50, 82, 4, K),
    "rat": e(54, 60, 30, 20, S) + c(28, 46, 10, P) + p("M24 62 L8 66 L24 74 Z", S) + dot(28, 60) + p("M84 64 Q100 56 90 40"),
    "pup": c(50, 54, 28, Y) + e(25, 48, 8, 17, N) + e(75, 48, 8, 17, N) + dot(41, 50) + dot(59, 50) + e(50, 60, 5, 4, K) + p("M50 64 Q44 72 38 67 M50 64 Q56 72 62 67") + p("M46 70 Q50 82 54 70 Z", P),
    "hen": e(52, 58, 28, 22, W) + c(28, 36, 12, W) + p("M18 36 L6 40 L18 43 Z", Y) + p("M22 24 Q26 14 30 22 Q36 14 36 26 Z", R) + dot(26, 34) + p("M78 50 L94 36 L88 62 Z", W) + p("M46 80 L46 94 M58 80 L58 94") + p("M46 56 Q58 72 68 54"),
    "duck": p("M14 56 Q30 60 38 50 L70 52 Q88 52 92 40 Q94 80 54 82 Q22 82 14 56 Z", Y) + c(34, 34, 16, Y) + p("M20 34 L4 38 L20 44 Z", O) + dot(30, 30),
    "fish": e(44, 50, 32, 20, B) + p("M72 50 L94 32 L94 68 Z", B) + dot(26, 46) + p("M48 38 Q56 50 48 62"),
    "bug": e(50, 56, 26, 28, R) + p("M26 44 Q50 28 74 44 M50 36 L50 84") + p("M34 26 L26 12 M66 26 L74 12") + c(50, 32, 13, K) + c(38, 60, 4, K) + c(62, 60, 4, K) + c(40, 74, 4, K) + c(60, 74, 4, K),
    "bat": e(50, 54, 10, 16, K) + p("M42 50 Q26 30 6 42 Q14 48 12 60 Q24 54 28 66 Q36 58 42 62 Z", K) + p("M58 50 Q74 30 94 42 Q86 48 88 60 Q76 54 72 66 Q64 58 58 62 Z", K) + p("M43 42 L42 30 L49 38 M57 42 L58 30 L51 38", K),
    "sun": p("M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94 M19 19 L27 27 M73 73 L81 81 M81 19 L73 27 M27 73 L19 81", w=5) + c(50, 50, 24, Y),
    "mat": p("M10 40 L90 40 L98 72 L2 72 Z", G) + p("M8 52 H92 M5 62 H95", w=3),
    "rug": r(12, 26, 76, 48, R, 3) + r(24, 38, 52, 24, Y, 3) + p("M12 32 H4 M12 44 H4 M12 56 H4 M12 68 H4 M88 32 H96 M88 44 H96 M88 56 H96 M88 68 H96", w=3),
    "tin": e(50, 24, 26, 9, S) + p("M24 24 V76 Q50 92 76 76 V24 Q50 42 24 24 Z", S) + p("M24 44 Q50 60 76 44 V62 Q50 78 24 62 Z", R),
    "pan": e(40, 52, 32, 26, K) + e(40, 50, 23, 17, S) + p("M70 46 L96 34 L98 42 L72 58 Z", N),
    "pin": c(50, 24, 14, R) + p("M50 38 L50 92", w=5),
    "pen": p("M20 80 L26 60 L70 16 L84 30 L40 74 Z", B) + p("M20 80 L26 60 L40 74 Z", W) + dot(22, 78, 3),
    "map": p("M10 24 L36 14 L64 26 L90 16 V78 L64 88 L36 76 L10 86 Z", W) + p("M36 14 V76 M64 26 V88", w=3) + p("M18 66 Q30 44 48 56 T82 36", "none", 3) + p("M76 30 L88 42 M88 30 L76 42", w=4),
    "hat": p("M26 62 V26 Q50 14 74 26 V62 Z", B) + e(50, 64, 42, 10, B) + p("M26 52 Q50 62 74 52", w=5),
    "cap": p("M18 58 Q18 24 52 24 Q82 24 82 58 Z", R) + p("M56 58 H98 Q94 70 70 68 Z", R) + c(50, 23, 4, R),
    "bag": p("M34 36 V26 Q34 12 50 12 Q66 12 66 26 V36") + p("M18 36 H82 L88 88 H12 Z", G) + p("M34 36 V46 M66 36 V46"),
    "box": p("M14 40 L50 26 L86 40 L50 54 Z", N) + p("M14 40 V74 L50 90 V54 Z", O) + p("M86 40 V74 L50 90 V54 Z", Y) + p("M14 40 L4 54 L38 68 L50 54 M86 40 L96 54 L62 68 L50 54", N),
    "bus": r(6, 24, 88, 48, Y, 8) + r(14, 32, 16, 16, W, 2) + r(36, 32, 16, 16, W, 2) + r(58, 32, 16, 16, W, 2) + p("M6 58 H94", w=3) + c(26, 74, 10, K) + c(74, 74, 10, K) + r(80, 34, 10, 30, W, 2),
    "van": p("M6 30 H66 L88 50 V72 H6 Z", B) + p("M60 36 L66 36 L80 50 H60 Z", W) + c(26, 74, 10, K) + c(70, 74, 10, K) + p("M50 30 V72", w=3),
    "bed": r(8, 48, 84, 22, B, 4) + p("M8 30 V84 M92 48 V84", w=6) + r(14, 38, 24, 14, W, 5),
    "cot": r(12, 50, 76, 20, W, 3) + p("M12 24 V88 M88 24 V88 M12 28 H88 M26 28 V50 M38 28 V50 M50 28 V50 M62 28 V50 M74 28 V50", w=4),
    "cup": p("M20 28 H70 L64 80 H26 Z", B) + p("M68 38 Q92 38 86 54 Q82 66 66 62"),
    "jug": p("M28 20 H68 L64 36 Q82 50 74 78 Q70 88 48 88 Q26 88 22 78 Q14 50 32 36 Z", G) + p("M68 40 Q94 40 88 58 Q84 70 76 68") + p("M28 20 L18 26 L31 34"),
    "jam": r(26, 16, 48, 14, R, 3) + r(20, 30, 60, 58, P, 8) + r(28, 46, 44, 24, W, 3) + c(43, 58, 6, R) + c(56, 58, 6, R),
    "bun": p("M10 60 Q10 24 50 24 Q90 24 90 60 Z", O) + r(10, 60, 80, 16, Y, 8) + p("M34 38 L38 42 M50 32 L52 37 M64 40 L68 37", w=3),
    "nut": p("M30 24 L70 24 L90 50 L70 78 L30 78 L10 50 Z", S) + c(50, 51, 15, W),
    "log": r(16, 40, 66, 30, N, 14) + e(80, 55, 12, 15, Y) + e(80, 55, 5, 7, W) + p("M28 48 H56 M34 60 H62", w=3),
    "rock": p("M12 78 Q8 50 30 40 Q44 14 66 32 Q92 40 90 78 Z", S) + p("M40 46 L50 56 M62 48 L68 60", w=3),
    "mud": p("M8 70 Q12 52 28 56 Q34 38 52 48 Q72 36 78 54 Q96 58 90 74 Q50 92 8 70 Z", N) + c(24, 32, 5, N) + c(66, 24, 4, N),
    "pot": p("M16 38 H84 L78 82 H22 Z", S) + r(12, 28, 76, 10, S, 4) + c(50, 22, 5, K) + p("M16 48 H4 V58 H18 M84 48 H96 V58 H82"),
    "tub": p("M8 46 H92 Q92 82 72 82 H28 Q8 82 8 46 Z", W) + p("M24 82 V92 M76 82 V92 M22 46 V22 Q22 12 32 14 L36 20") + c(44, 38, 7, B) + c(60, 34, 9, B) + c(72, 42, 5, B),
    "tap": p("M12 34 H56 Q76 34 76 58 H60 Q60 48 50 48 H12 Z", S) + p("M36 34 V20 M24 18 H48", w=6) + p("M68 66 Q60 80 68 84 Q76 80 68 66 Z", B),
    "fan": c(50, 40, 28, W) + p("M50 40 Q36 24 50 16 Q60 26 50 40 Q70 34 74 48 Q60 56 50 40 Q46 62 32 58 Q32 44 50 40 Z", B) + c(50, 40, 4, K) + p("M50 68 V84 M32 88 H68", w=6),
    "web": p("M50 8 V92 M8 50 H92 M20 20 L80 80 M80 20 L20 80", w=3) + p("M50 28 L66 34 L72 50 L66 66 L50 72 L34 66 L28 50 L34 34 Z M50 14 L76 24 L86 50 L76 76 L50 86 L24 76 L14 50 L24 24 Z", w=3),
    "net": p("M44 44 Q20 56 40 84 Q70 92 74 60 Q66 38 44 44 Z", W) + p("M44 44 Q66 38 74 60", w=5) + p("M66 44 L92 10", w=6) + p("M36 56 L70 74 M34 70 L62 84 M54 46 L44 84 M68 52 L56 88", w=2),
    "ship": p("M8 62 H92 L78 86 H22 Z", R) + r(30, 42, 40, 20, W, 2) + r(44, 20, 12, 22, Y, 2) + p("M2 92 Q14 84 26 92 T50 92 T74 92 T98 92", "none", 4),
    "shop": r(14, 40, 72, 48, W, 2) + p("M8 24 H92 L86 44 H14 Z", R) + r(24, 52, 20, 36, B, 2) + r(54, 52, 24, 20, Y, 2) + p("M29 24 L30 44 M50 24 V44 M71 24 L70 44", w=3),
    "shed": p("M10 44 L50 14 L90 44 Z", R) + r(18, 44, 64, 44, N, 1) + r(40, 56, 20, 32, W, 1),
    "dish": e(50, 54, 44, 20, B) + e(50, 51, 28, 11, W),
    "chip": p("M30 34 L36 88 H64 L70 34 Z", R) + p("M34 34 V12 H42 V34 M46 34 V8 H54 V34 M58 34 V14 H66 V34", Y),
    "bell": p("M22 70 Q30 62 30 42 Q30 20 50 20 Q70 20 70 42 Q70 62 78 70 Z", Y) + c(50, 78, 7, O) + p("M50 20 V10", w=5),
    "sock": p("M36 10 H64 V52 L86 72 Q90 88 74 90 Q58 90 36 62 Z", B) + p("M36 22 H64", w=5),
    "lock": r(22, 44, 56, 42, Y, 6) + p("M34 44 V30 Q34 14 50 14 Q66 14 66 30 V44", w=6) + c(50, 62, 5, K) + p("M50 64 V74"),
    "six": "".join(c(x, y, 9, B) for x in (30, 70) for y in (24, 50, 76)),
    "kid": c(50, 28, 16, N) + p("M34 26 Q50 4 66 26 Q50 18 34 26 Z", K) + dot(44, 29) + dot(56, 29) + p("M44 36 Q50 41 56 36", w=3) + p("M32 82 Q32 46 50 46 Q68 46 68 82 Z", G),
    "man": c(50, 22, 14, P) + p("M36 20 Q50 0 64 20 Q50 12 36 20 Z", N) + dot(45, 23) + dot(55, 23) + p("M45 30 Q50 33 55 30", w=3) + r(32, 38, 36, 34, B, 8) + p("M42 72 V94 M58 72 V94 M32 44 L20 64 M68 44 L80 64", w=6),
    "dig": p("M62 12 L36 58", w=6) + p("M54 6 L70 16", w=6) + p("M28 54 L46 64 Q42 82 22 86 Q18 68 28 54 Z", S) + p("M50 88 Q66 66 92 88 Z", N),
    "apple": p("M50 32 Q40 22 26 28 Q8 38 16 62 Q26 90 42 86 Q50 82 58 86 Q74 90 84 62 Q92 38 74 28 Q60 22 50 32 Z", R) + p("M50 32 Q48 18 54 10") + p("M54 20 Q66 6 78 12 Q72 26 54 20 Z", G),
    "robot": r(24, 26, 52, 36, S, 6) + c(39, 42, 6, Y) + c(61, 42, 6, Y) + p("M38 54 H62") + p("M50 26 V14") + c(50, 11, 4, R) + r(32, 66, 36, 24, B, 4) + p("M32 72 L16 82 M68 72 L84 82", w=5),
    "pencil": p("M14 86 L20 64 L70 14 L86 30 L36 80 Z", Y) + p("M14 86 L20 64 L36 80 Z", W) + p("M62 22 L78 38 L86 30 L70 14 Z", P) + p("M14 86 L17 76 L24 83 Z", K) + p("M28 72 L70 30", w=3),
    "rocket": p("M50 6 Q72 28 68 66 H32 Q28 28 50 6 Z", W) + c(50, 38, 9, B) + p("M32 48 L14 72 L33 66 Z", R) + p("M68 48 L86 72 L67 66 Z", R) + p("M40 68 Q42 90 50 94 Q58 90 60 68 Z", O),
    "banana": p("M20 18 Q18 74 78 82 Q90 82 90 74 Q46 62 34 16 Q26 10 20 18 Z", Y) + p("M20 18 L18 8 L30 8 L34 16 Z", N) + p("M28 28 Q36 64 76 78", w=3),
    "umbrella": p("M8 52 Q12 14 50 14 Q88 14 92 52 Q82 42 71 52 Q60 42 50 52 Q40 42 29 52 Q18 42 8 52 Z", R) + p("M50 14 V6 M50 52 V82 Q50 92 60 92 Q70 92 70 82", w=5) + p("M50 14 Q34 28 29 52 M50 14 Q66 28 71 52", w=3),
    "tomato": e(50, 58, 38, 32, R) + p("M50 30 L34 22 L42 34 L28 42 L46 40 L50 52 L54 40 L72 42 L58 34 L66 22 Z", G) + p("M50 30 V14", w=5),
    "wet": p("M50 10 Q20 50 26 66 Q32 86 50 86 Q68 86 74 66 Q80 50 50 10 Z", B) + p("M38 62 Q40 74 50 76", w=3),
}
PICTURES = {k: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g stroke="{INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none">{v}</g></svg>'
            for k, v in PICTURES.items()}


def formation_svg(letter):
    """Printable stroke diagram: four writing lines, numbered strokes, start dot, arrow at the end of each stroke."""
    from letterforms import STROKES
    import re
    w, strokes = STROKES[letter]
    lines = "".join(f'<path d="M-24 {y} H{w + 24}" stroke="{col}" stroke-width="1.2"{d}/>' for y, col, d in
                    ((0, "#b9c3d6", ""), (42, "#5b9bea", ' stroke-dasharray="4 4"'), (100, "#ef6a5a", ""), (142, "#b9c3d6", "")))
    body = "".join(f'<path d="{d}" stroke="{INK}" stroke-width="9" opacity=".28"/><path d="{d}" stroke="{INK}" stroke-width="2" marker-end="url(#a)"/>' for d in strokes)
    dots = ""
    for i, d in enumerate(strokes):
        x, y = map(float, re.match(r"M(-?[\d.]+) (-?[\d.]+)", d).groups())
        dots += f'<circle cx="{x}" cy="{y}" r="6.5" fill="#1c8a5b" stroke="none"/><text x="{x}" y="{y + 3.4}" font-family="sans-serif" font-size="9.5" font-weight="700" text-anchor="middle" fill="#fff" stroke="none">{i + 1}</text>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -14 {w + 48} 172"><defs><marker id="a" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto">'
            f'<path d="M0 0 L8 4 L0 8 Z" fill="{INK}"/></marker></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round">{lines}{body}{dots}</g></svg>')
