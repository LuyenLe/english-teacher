"""Grapheme-phoneme alignment and decodability check.

GPC order is the approved lesson order (docs/audit/CODE_MAP.md); this file does not change it.
Pronunciations come from the CMU Pronouncing Dictionary (BSD). A word is decodable at a lesson only when
every one of its grapheme-phoneme pairs, and its consonant clusters, were taught in that lesson or before.
"""
import re, functools
import cmudict

ORDER = """L00-11 L00-12 L00-13 L00-14 L00-01 L00-08 L00-09 L00-10
L01-01 L00-05 L01-02 L00-06 L01-03 L00-02 M1 L01-04 L00-03 M2 L01-05 L00-07 L01-06 L01-07 L01-08
L02-01 L02-02 L05-02 L02-03 L02-04 M3 M4 L06-01 L02-05 L07-01 L02-06 L02-07 L02-08 L02-10 L02-11
L03-09 L03-01 L03-02 L03-03 L05-04 L05-03 L03-04 L03-05 L03-06 L05-09 L03-07 L03-08 M5 L06-02 L03-10 L07-02 L02-09 L03-12
L04-01 L04-02 L04-03 L04-04 L04-05 L04-06 L07-03 L04-07 L04-09 L04-10 M6 L04-11 L04-12
L05-01 L05-05 L05-06 L05-07 L05-08 L05-10 L05-11 L05-12 L05-14
L06-03 L06-04 L06-05 L06-06 L06-07 L06-08 L06-09 L06-10 L06-11 L06-12
L07-04 L07-05 L07-06 L07-07 L07-08 L07-09 L07-10 L07-12""".split()
ORD = {c: i for i, c in enumerate(ORDER)}
assert len(ORDER) == 96

# grapheme: [(phonemes, lesson)], first entry is the default used for made-up words
G = {}
def add(lesson, spec):
    for item in spec.split():
        g, p = item.split("=")
        G.setdefault(g, []).append((tuple(p.split("+")) if p != "-" else (), lesson))
add("L01-01", "s=S a=AE t=T p=P")
add("L01-02", "i=IH n=N m=M d=D")
add("L01-03", "g=G o=AA o=AO c=K k=K")
add("L01-04", "e=EH u=AH1 r=R h=HH")
add("L01-05", "b=B f=F l=L j=JH")
add("L01-06", "v=V w=W y=Y z=Z x=K+S")
add("L01-07", "s=Z")
add("L02-01", "sh=SH ch=CH")
add("L02-02", "ck=K ff=F ll=L ss=S zz=Z")
add("L05-02", "es=AH0+Z es=IH0+Z es=Z")
add("L02-03", "th=TH th=DH")
add("L02-04", "qu=K+W")
add("M3", "ng=NG n=NG ng=NG+G")
add("M4", "wh=W wh=HH+W")
add("L03-09", "e=IY o=OW y=AY i=AY y=IY0 y=IY2")
add("L03-01", "a_e=EY")
add("L03-02", "i_e=AY o_e=OW")
add("L03-03", "u_e=UW u_e=Y+UW e_e=IY")
add("L05-04", "c=S g=JH ce=S ge=JH")
add("L05-03", "ed=T ed=D ed=IH0+D ed=AH0+D pp=P gg=G tt=T nn=N dd=D bb=B mm=M rr=R")
add("L03-04", "ai=EY ay=EY")
add("L03-05", "ee=IY ea=IY se=Z ve=V")
add("L03-06", "igh=AY ie=AY ies=AY+Z")
add("L05-09", "'=-")
add("L03-07", "oa=OW ow=OW oe=OW")
add("L03-08", "oo=UW oo=UH")
add("M5", "ew=UW ew=Y+UW ue=UW ue=Y+UW")
add("L04-01", "se=S ar=AA+R or=AO+R ore=AO+R oor=AO+R")
add("L04-02", "er=ER ir=ER ur=ER er=ER0 or=ER0 ar=ER0")
add("L04-03", "air=EH+R are=EH+R ear=IH+R eer=IH+R ear=EH+R")
add("L04-04", "oi=OY oy=OY")
add("L04-05", "ou=AW ow=AW")
add("L04-06", "au=AO aw=AO au=AA aw=AA")
add("L04-07", "a=EY u=UW u=Y+UW i=AH0 e=IH0 e=AH0 i=IH0 ey=IY0 i=IY0 a=AO")
add("L04-09", "le=AH0+L el=AH0+L al=AH0+L")
add("M6", "a=AH0 o=AH0 u=AH0 a=IH0 on=AH0+N ai=AH0 ou=AH0 y=IH0 e=- ure=Y+ER0 er=R")
add("L05-01", "cc=K")
add("L05-05", "tch=CH dge=JH")
add("L05-06", "kn=N wr=R gn=N mb=M")
add("L05-07", "ph=F")
add("L05-10", "re=R+IY re=R+IH0")
add("L05-11", "ful=F+AH0+L ly=L+IY0 ly=L+IY2")
add("L05-12", "est=AH0+S+T est=IH0+S+T")
VOW = set("AE AA AO EH AH IH UH UW IY EY AY OW AW OY ER".split())
SPLIT = {"a_e", "i_e", "o_e", "u_e", "e_e"}
CMU = cmudict.dict()
EXTRA = {}   # word -> phoneme list(s) for names or words missing from the dictionary (filled from content)

def eq(rule, ph):
    return rule == ph or (rule[-1] not in "012" and rule == ph.rstrip("012")) or (rule[-1] == "1" and ph == rule[:-1] + "2")

def prons(w):
    if w in EXTRA: return EXTRA[w]
    p = CMU.get(w)
    if p: return p
    if w.endswith("'s") and w[:-2] in CMU: return [q + ([("S" if q[-1] in ("P", "T", "K", "F", "TH") else "Z")]) for q in CMU[w[:-2]]]
    return []

def segs(w, ph, limit):
    """All alignments of word w with phonemes ph using GPCs known at order index <= limit."""
    out = []
    def go(i, j, acc, pend):
        # pend: grapheme index whose split-e is still open
        if len(out) > 40: return
        if i == len(w):
            if j == len(ph) and pend is None: out.append(list(acc))
            return
        if pend is not None and i == pend + 2 and w[i] == "e":
            # the closing e of a split digraph
            go(i + 1, j, acc + [("e", "", None)], None)
        for n in (4, 3, 2, 1):
            g = w[i:i + n]
            if len(g) < n: continue
            for p, les in G.get(g, ()):
                if ORD[les] > limit: continue
                if pend is not None and i + n > pend + 2: continue
                if g in ("ce", "ge", "se", "ve") and i + n != len(w): continue
                if g == "e" and p == () and i + 1 != len(w): continue
                if j + len(p) <= len(ph) and all(eq(a, b) for a, b in zip(p, ph[j:j + len(p)])):
                    go(i + n, j + len(p), acc + [(g, " ".join(ph[j:j + len(p)]), les)], pend)
        if pend is None and i + 2 < len(w) and w[i + 1] not in "aeiou" and w[i + 2] == "e":
            for p, les in G.get(w[i] + "_e", ()):
                if ORD[les] <= limit and j + len(p) <= len(ph) and all(eq(a, b) for a, b in zip(p, ph[j:j + len(p)])):
                    go(i + 1, j + len(p), acc + [(w[i] + "_e", " ".join(ph[j:j + len(p)]), les)], i)
    go(0, 0, [], None)
    return out

def is_v(p): return p.rstrip("012") in VOW

def cluster_need(ph, s_ok=True):
    """Latest lesson needed for the consonant clusters of a one-syllable word."""
    v = [i for i, p in enumerate(ph) if is_v(p)]
    if len(v) == 2 and ph[-1] == "Z" and ph[-2][:2] in ("AH", "IH") and ph[-3] in ("S", "Z", "SH", "CH", "JH"): ph = ph[:-2]; v = v[:1]   # box-es
    if len(v) != 1: return "L02-10" if len(v) > 1 else "L01-01"
    on, co = ph[:v[0]], ph[v[0] + 1:]; need = "L01-01"
    def up(l):
        nonlocal need
        if ORD[l] > ORD[need]: need = l
    if len(on) == 3 and on != ["S", "K", "W"]: up("L02-09")
    elif len(on) == 3: up("L02-09")
    elif len(on) == 2 and on[1] not in ("Y",) and on != ["K", "W"] and on != ["HH", "W"]:
        up({"L": "L02-06", "R": "L02-07"}.get(on[1], "L02-08") if on[0] != "S" or on[1] == "L" else "L02-08")
    if co and co[0] in ("R",): co = co[1:]
    if co and co[-1] in ("S", "Z") and len(co) > 1: co = co[:-1]
    if len(co) >= 2 and co != ["K", "S"] and co != ["NG", "K"]: up("L02-05")
    return need

@functools.lru_cache(None)
def parse(w, code):
    """-> (segments, None) when decodable at lesson code, else (None, reason)."""
    limit = ORD[code]; ps = prons(w)
    if not ps: return None, "không có trong từ điển phát âm"
    best = None
    for ph in ps:
        c = cluster_need(ph)
        for s in segs(w, ph, limit):
            if ORD[c] > limit and not all(True for _ in ()): continue
            key = (ORD[c] > limit, max(ORD[l] for _, _, l in s if l), len(s) * 0 + sum(1 for g, _, _ in s if len(g) == 1), len(ph))
            if best is None or key < best[0]: best = (key, s, ph, c)
    if best is None:
        for ph in ps:
            for s in segs(w, ph, 999):
                m = max((l for _, _, l in s if l), key=ORD.get); return None, "cần " + m
        return None, "không khớp quy tắc nào"
    if best[0][0]: return None, "cụm phụ âm cần " + best[3]
    return best, None

def pseudo(w, code):
    """Segments of a made-up word, using the default sound of every taught grapheme, longest first."""
    limit = ORD[code]; i, out, pend = 0, [], None
    while i < len(w):
        if pend == i: out.append(("e", "", None)); i += 1; pend = None; continue
        if i + 2 == len(w) - 1 and w[i] in "aiou" and w[i + 1] not in "aeiou" and w[i + 2] == "e" and ORD[G[w[i] + "_e"][0][1]] <= limit:
            p, l = G[w[i] + "_e"][0]; out.append((w[i] + "_e", " ".join(q.rstrip("01") + ("1" if is_v(q) else "") for q in p), l)); pend = i + 2; i += 1; continue
        for n in (4, 3, 2, 1):
            g = w[i:i + n]; r = [x for x in G.get(g, ()) if ORD[x[1]] <= limit and x[0]]
            if n == 1 and i == len(w) - 1 and g in "eiouy" and not re.search("[aeiou]", w[:i]) and ORD["L03-09"] <= limit: out.append((g, {"e": "IY1", "i": "AY1", "o": "OW1", "u": "UW1", "y": "AY1"}[g], "L03-09")); i += 1; break
            if len(g) == n and r:
                p, l = r[0]; out.append((g, " ".join(q.rstrip("01") + ("1" if is_v(q) else "") for q in p), l)); i += n; break
        else: return None
    return out

IPA = {"AE": "æ", "AA": "ɑː", "AO": "ɔː", "EH": "ɛ", "IH": "ɪ", "AH": "ʌ", "UH": "ʊ", "UW": "uː", "IY": "iː", "EY": "eɪ", "AY": "aɪ", "OW": "oʊ", "AW": "aʊ", "OY": "ɔɪ", "ER": "ɜː",
       "CH": "tʃ", "JH": "dʒ", "SH": "ʃ", "ZH": "ʒ", "TH": "θ", "DH": "ð", "NG": "ŋ", "R": "ɹ", "HH": "h", "Y": "j", "G": "ɡ"}
def ipa(ph):
    o = ""
    for q in ph:
        b, s = q.rstrip("012"), q[-1] if q[-1] in "012" else ""
        t = IPA.get(b, b.lower())
        if s == "0": t = {"AH": "ə", "ER": "ɚ", "IY": "i"}.get(b, t)
        o += {"1": "ˈ", "2": "ˌ"}.get(s, "") + t
    return o

if __name__ == "__main__":
    import sys
    for a in sys.argv[2:]: print(a, parse(a, sys.argv[1]) if a[0] != "*" else pseudo(a[1:], sys.argv[1]))
