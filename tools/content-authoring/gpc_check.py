"""Decodability analyser shared by the build and validate steps.

A word is decodable in lesson L only if every (grapheme, phoneme) pair of its
segmentation was introduced in a lesson <= L and its position constraints hold.
Tricky words are allowed from the lesson in which they are taught.
"""
import re
from gpc_data import (GPCS, TRICKY, PUNCT, SPECIAL_SEG, NAMES, WORDS, ORD,
                      LESSON_ORDER, _seg)

PAIR_INTRO = {}      # (grapheme, phoneme) -> lesson id
FLAGS = {}           # (grapheme, phoneme) -> flags
DEFAULT_PHONEME = {}  # grapheme -> first-taught phoneme
for g in GPCS:
    PAIR_INTRO[(g["grapheme"], g["phoneme"])] = g["introduced_in"]
    FLAGS[(g["grapheme"], g["phoneme"])] = g["flags"]
    DEFAULT_PHONEME.setdefault(g["grapheme"], g["phoneme"])

NAME_SET = {n.lower() for n in NAMES}
WORD_SET = set(WORDS)
TITLE_WORDS = {"mom", "dad"}   # may be capitalised anywhere when used as a name of address


def segment(word):
    """Return list of (grapheme, phoneme) for a lexicon word."""
    w = word.lower()
    if w in SPECIAL_SEG:
        parts = SPECIAL_SEG[w].split(".")
        out = []
        for p in parts:
            if ":" in p:
                g, ph = p.split(":")
            else:
                g, ph = p, DEFAULT_PHONEME.get(p)
            out.append((g, ph))
        return out
    return [(g, DEFAULT_PHONEME.get(g)) for g in _seg(w)]


def analyze_word(word):
    w = word.lower()
    pairs = segment(w)
    problems = []
    if "".join(g for g, _ in pairs) != w:
        problems.append("segmentation does not spell the word")
    earliest = -1
    last = len(pairs) - 1
    for i, (g, ph) in enumerate(pairs):
        intro = PAIR_INTRO.get((g, ph))
        if intro is None:
            problems.append(f"no GPC taught for {g}->{ph}")
            continue
        earliest = max(earliest, ORD[intro])
        fl = FLAGS[(g, ph)]
        if fl.get("initial_only") and i != 0:
            problems.append(f"{g}->{ph} only allowed word-initially")
        if fl.get("final_only") and i != last:
            problems.append(f"{g}->{ph} only allowed word-finally")
        if fl.get("not_initial") and i == 0:
            problems.append(f"{g}->{ph} not allowed word-initially")
    return {"word": w, "pairs": pairs, "earliest": LESSON_ORDER[earliest] if earliest >= 0 else None,
            "problems": problems}


LEX = {}
for _w in WORDS:
    LEX[_w] = analyze_word(_w)
for _n in NAMES:
    if _n.lower() in LEX:          # e.g. Pat / pat: keep the word entry, allow the capitalised name too
        LEX[_n.lower()]["also_name"] = True
    else:
        LEX[_n.lower()] = dict(analyze_word(_n), name=True)

TOKEN_RE = re.compile(r"[A-Za-z]+|[.,!?]|\S")


def tokenize(text):
    return TOKEN_RE.findall(text)


def analyze_text(text, lesson_id):
    """Classify every token of `text` for a learner at `lesson_id`."""
    cur = ORD[lesson_id]
    toks = tokenize(text)
    words, problems = [], []
    stripped = text.strip()
    # single words/fragments (e.g. a word option) are not sentences: no forced capital
    sentence_start = True if (stripped[:1].isupper() or stripped[-1:] in ".!?" or " " in stripped) else False
    used_pairs, new_pairs, tricky_used = [], [], []
    for t in toks:
        if t in PUNCT:
            if ORD[PUNCT[t]] > cur:
                problems.append(f"punctuation '{t}' not taught until {PUNCT[t]}")
            sentence_start = t in ".!?"
            continue
        if not re.fullmatch(r"[A-Za-z]+", t):
            problems.append(f"unsupported character '{t}'")
            continue
        lw = t.lower()
        # capitalisation
        is_name = lw in NAME_SET
        if t[0].isupper() and not sentence_start and not is_name and t != "I" and lw not in TITLE_WORDS:
            problems.append(f"unexpected capital in '{t}'")
        if sentence_start and not t[0].isupper():
            problems.append(f"sentence should start with a capital: '{t}'")
        if is_name and not t[0].isupper() and lw not in WORD_SET:
            problems.append(f"name needs a capital: '{t}'")
        sentence_start = False
        if t == "I" or lw in TRICKY and (lw != "i"):
            key = "I" if t == "I" else lw
            taught = TRICKY.get(key)
            if taught is None:
                problems.append(f"'{t}' is not a tricky word")
            elif ORD[taught[0]] > cur:
                problems.append(f"tricky word '{t}' not taught until {taught[0]}")
            else:
                tricky_used.append(key)
                words.append({"word": t, "class": "tricky"})
            continue
        ent = LEX.get(lw)
        if ent is None:
            problems.append(f"'{t}' not in decodable lexicon")
            words.append({"word": t, "class": "unknown"})
            continue
        if ent["problems"]:
            problems.append(f"'{t}' lexicon error: {ent['problems']}")
        if ORD[ent["earliest"]] > cur:
            problems.append(f"'{t}' needs GPC taught in {ent['earliest']} (> {lesson_id})")
            words.append({"word": t, "class": "too_early"})
            continue
        words.append({"word": t, "class": "name" if ent.get("name") else "decodable"})
        for pr in ent["pairs"]:
            used_pairs.append(pr)
            if PAIR_INTRO[pr] == lesson_id:
                new_pairs.append(pr)
    sents = [s for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s]
    nwords = len(words)
    uniq = sorted({w["word"].lower() for w in words})
    return {
        "ok": not problems, "problems": problems,
        "word_count": nwords, "unique_words": len(uniq),
        "sentence_count": len(sents),
        "avg_words_per_sentence": round(nwords / len(sents), 1) if sents else 0,
        "max_phonemes_in_word": max([len(LEX[w]["pairs"]) for w in uniq if w in LEX] or [0]),
        "grapheme_phoneme_pairs_used": sorted({f"{g}->{p}" for g, p in used_pairs}),
        "new_in_this_lesson": sorted({f"{g}->{p}" for g, p in new_pairs}),
        "tricky_words_used": sorted(set(tricky_used)),
        "tricky_ratio": round(len(tricky_used) / nwords, 2) if nwords else 0,
        "words": words,
    }


def lexicon_json():
    out = []
    for w, e in sorted(LEX.items()):
        out.append({
            "word": w, "name": bool(e.get("name")),
            "segmentation": [{"grapheme": g, "phoneme": p} for g, p in e["pairs"]],
            "decodable_from": e["earliest"], "problems": e["problems"],
        })
    return out
