"""Shared builders for phonics lessons (Stage 01+). Pure authoring convenience: every
learner-read string still goes through the GPC validator."""
from lib import *
from gpc_data import GPCS, TRICKY
from letters import FORMATION
from gpc_check import LEX

def place(options, answer, k):
    """Deterministically place the answer at position k % len(options)."""
    rest = [o for o in options if o != answer]
    k = k % len(options)
    return rest[:k] + [answer] + rest[k:]


def gpc(g, p):
    return next(x for x in GPCS if x["grapheme"] == g and x["phoneme"] == p)


def teach_block(L, g, p):
    x = gpc(g, p)
    letters = g
    body = (f"The letter{'s' if len(g) > 1 else ''} {g} make{'' if len(g) > 1 else 's'} the sound {p}, as in the word '{x['keyword']}'. "
            f"How to say it: {x['mouth_cue']}")
    assets = [a_phoneme(g, p, L.lid), a_mouth(g if p != "/z/" or g != "s" else "s-z", L.lid)]
    bid = L.block("explanation", f"New code: {g} says {p}", body, "teach", examples=[x["keyword"]], assets=assets,
                  meta={"x_gpc": f"{g}->{p}"})
    L.__dict__.setdefault("tb", {})[g if p not in ("/z/",) or g != "s" else "s/z"] = bid
    return bid


def formation_block(L, letters):
    cues = " / ".join(f"{x}: {FORMATION[x]}" for x in letters)
    bid = L.block("image", "How to write the letters", "Say the cue while you write. Cues: " + cues, "teach",
                  assets=[a_form(x, L.lid) for x in letters])
    L.__dict__.setdefault("tb", {})["formation"] = bid
    return bid


def blend_audio(L, words):
    ids = [a_word(w, L.lid) for w in words]
    return L.block("audio", "Listen: sounds, then the word", "Listen to each word said sound by sound, then blended: " + ", ".join(words) + ".",
                   "worked_example", examples=words, assets=ids)


def worked_blend(L, entries):
    """entries: list of (word, [graphemes])"""
    ex = []
    steps = []
    for w, gs in entries:
        ex.append(" - ".join(gs) + "  ->  " + w)
    body = ("Say each sound in order, with a short touch under each letter (or letters, for a digraph). Then slide the sounds together to say the word. "
            "To spell, do the same in reverse: say the word, say each sound, and write one letter (or digraph) for each sound.")
    bid = L.block("example", "Worked example: blend and segment", body, "worked_example", examples=ex)
    L.__dict__.setdefault("tb", {})["blend"] = bid
    return bid


def tricky_block(L, words):
    ex = [f"{w}  {TRICKY[w][1]}  - {TRICKY[w][2]}" for w in words]
    bid = L.block("explanation", "Tricky words", "Some words have a part that does not follow the codes you know yet. "
                   "We mark that part and learn the whole word by heart. Learn: " + ", ".join(words) + ".",
                   "teach", examples=ex, assets=[a_word(w, L.lid) for w in words], meta={"x_tricky_words": list(words)})
    for w in words:
        L.__dict__.setdefault("tb", {})[w] = bid
    return bid


# exercises -------------------------------------------------------------
def ex_listen_letter(L, phase, obj, g, p, dis, remed, k=0):
    opts = place([g] + dis, g, k)
    x = gpc(g, p)
    L.sc(phase, obj, "Listen. Tap the letter that makes this sound.", "Which letter makes this sound?", opts, g,
         f"The letter {g} makes the sound {p}, as in '{x['keyword']}'.", skill("phonics.gpc"),
         hint="Say the sound yourself, then look at each letter.", text=[], remed=remed, rem_note=f"Teaches {g}->{p}",
         audio=a_phoneme(g, p, L.lid), listen=True)
    L.gr(opts)


def ex_listen_word(L, phase, obj, word, options, remed, k=0, tags=None):
    opts = place(options, word, k)
    L.sc(phase, obj, "Listen. Tap the word you hear.", "Which word do you hear?", opts, word,
         f"You heard '{word}'. Say each sound in your head and check each letter.", tags or skill("decoding.word_reading", "phonemic.awareness"),
         hint="Sound out each word and compare.", remed=remed, rem_note="Blending practice", audio=a_word(word, L.lid), listen=True)


def ex_dict_word(L, phase, obj, word, remed, hint="Say the word, say each sound, then write a letter for each sound."):
    L.fill(phase, obj, "Listen. Type the word you hear.", "Type the word.", [word],
           f"The word is '{word}': " + " - ".join(g for g, _ in LEX[word]["pairs"]) + ". One code for each sound.", skill("phonics.encoding", "writing.spelling"),
           hint=hint, audio=a_word(word, L.lid), remed=remed, rem_note="Encoding practice")


def ex_dict_sent(L, phase, obj, sentence, n, remed):
    L.fill(phase, obj, "Listen. Type the sentence you hear. Start with a capital letter and end with a mark.", "Type the sentence.", [sentence],
           f"The sentence is: {sentence}", skill("writing.dictation", "writing.sentence"), hint="Say the sentence again. Count the words.",
           audio=a_sent(L.lid, n, sentence), remed=remed, rem_note="Sentence dictation")


def ex_build(L, phase, obj, word, graphemes, remed):
    L.order(phase, obj, "Put the letters in order to build the word.", f"Build the word: {word}", graphemes,
            f"The word '{word}' has {len(graphemes)} sounds: " + " - ".join(graphemes) + ".", skill("phonics.segmenting", "phonics.encoding"),
            hint="Say the word slowly. Which sound do you hear first?", text=[word], remed=remed, rem_note="Segmenting and spelling")
    L.gr(graphemes)


def ex_match_keywords(L, phase, obj, pairs, remed):
    L.match(phase, [0, 1] if obj == 1 else obj, "Match each letter to a word that has its sound.", "Match the letter and the word.", pairs,
            "Each letter is matched with a word that starts with (or contains) its sound.", skill("phonics.gpc"),
            text=[p[1] for p in pairs], remed=remed, rem_note="Letter-sound keywords")
    L.gr([p[0] for p in pairs])


def ex_sentence_build(L, phase, obj, sentence, remed):
    words = sentence.split(" ")
    L.order(phase, obj, "Tap the words in order to make a sentence.", "Build the sentence.", words,
            f"The sentence is: {sentence}", skill("writing.sentence", "reading.sentence"),
            hint="A sentence starts with a capital letter and ends with a mark.", text=[sentence], remed=remed, rem_note="Sentence construction")


def cloze(L, phase, obj, template, options, answer, why, remed, k=0):
    opts = place(options, answer, k)
    L.sc(phase, obj, "Read the sentence. Tap the word that fits.", template, opts, answer, why,
         skill("reading.sentence", "comprehension.vocabulary"), hint="Read the sentence with each word. Which one makes sense?",
         text=[template.replace("___", o) for o in opts], remed=remed, rem_note="Reading sentences")


def write_letters(L, obj, letters, remed, rubric="RUB-S01-LETTER"):
    L.written("writing", obj, "Do this on paper. Check with the list.",
              "Write each letter three times on the line, saying the cue as you write: " + ", ".join(letters) + ".",
              rubric, [" ".join(x * 3 for x in letters)], ["Wrong start point or direction", "Reversed letters", "Letters floating above the line"],
              "Trace the model three times while saying the cue, then copy once from memory.", skill("writing.letter_formation"),
              remed=remed, assets=[f"IMG-FORM-{x}" for x in letters if len(x) == 1])


def write_words(L, obj, words, remed, rubric="RUB-S01-WORD"):
    L.written("writing", obj, "Do this on paper. Listen to each word, then write it. Check with the list.",
              "Write these words: " + ", ".join(words) + ".", rubric, [", ".join(words)],
              ["A sound has no letter (missing letter)", "Letters in the wrong order", "A letter reversed"],
              "Say the word slowly, tap one finger per sound, then write one letter (or digraph) for each tap.",
              skill("writing.spelling", "phonics.encoding"), text=words, remed=remed, assets=[a_word(w, L.lid) for w in words])


def write_sentence(L, obj, sentence, remed, rubric="RUB-S01-SENT"):
    L.written("writing", obj, "Do this on paper. Listen to the sentence, then write it. Check with the list.",
              f"Write this sentence: {sentence}", rubric, [sentence],
              ["No capital letter at the start", "No mark at the end", "No spaces between words"],
              "Say the sentence, count the words on your fingers, then write one word at a time with a finger space between words.",
              skill("writing.dictation", "writing.sentence"), text=[sentence], remed=remed)


# deterministic phonological logic (used at authoring time AND re-checked by validate.py) --------
from gpc_check import LEX
VOWELS = {"a", "e", "i", "o", "u"}


def _pairs(w):
    return LEX[w.lower()]["pairs"]


def rime(w):
    pr = _pairs(w)
    for i, (g, _) in enumerate(pr):
        if g in VOWELS:
            return tuple(pr[i:])
    return None


def logic_matches(kind, target, options):
    out = []
    for o in options:
        pr = _pairs(o)
        if kind == "initial" and pr[0][1] == target: out.append(o)
        elif kind == "final" and pr[-1][1] == target: out.append(o)
        elif kind == "medial" and len(pr) == 3 and pr[1][1] == target: out.append(o)
        elif kind == "rhyme" and o.lower() != target.lower() and rime(o) == rime(target): out.append(o)
        elif kind == "end_letter" and pr[-1][0] == target: out.append(o)
        elif kind == "has_grapheme" and any(g == target for g, _ in pr): out.append(o)
        elif kind == "sound_count" and len(pr) == int(target): out.append(o)
    return out


def ex_phon(L, phase, obj, kind, target, options, remed, k=0, multi=False, hint=None):
    ans = logic_matches(kind, target, options)
    assert (len(ans) >= 2) if multi else (len(ans) == 1), (L.lid, kind, target, options, ans)
    sing = {"initial": f"starts with the sound {target}", "final": f"ends with the sound {target}",
            "medial": f"has the sound {target} in the middle", "rhyme": f"rhymes with {target}",
            "end_letter": f"ends with the letter {target}", "has_grapheme": f"has the letters {target}"}
    plur = {"initial": f"start with the sound {target}", "final": f"end with the sound {target}",
            "medial": f"have the sound {target} in the middle", "rhyme": f"rhyme with {target}",
            "end_letter": f"end with the letter {target}", "has_grapheme": f"have the letters {target}"}
    prompt = (f"Tap ALL the words that {plur[kind]}." if multi else f"Which word {sing[kind]}?")

    def detail(w):
        pr = _pairs(w)
        if kind == "initial": return f"'{w}' begins with {pr[0][0]}, which says {pr[0][1]}"
        if kind == "final": return f"'{w}' ends with {pr[-1][0]}, which says {pr[-1][1]}"
        if kind == "medial": return f"'{w}' has {pr[1][0]} in the middle, which says {pr[1][1]}"
        if kind == "rhyme": return f"'{w}' and '{target}' end with the same sounds ({'-'.join(g for g, _ in rime(w))})"
        if kind == "end_letter": return f"'{w}' ends with the letter {target}"
        return f"'{w}' has the letters {target}"
    why = "; ".join(detail(w) for w in ans) + "."
    tags = skill("phonics.gpc", "decoding.word_reading")
    text = list(options) + ([target] if kind == "rhyme" else [])
    if multi:
        L.ms(phase, obj, "Read each word. Tap ALL the right words.", prompt, list(options), ans, why, tags,
             hint=hint or "Sound out each word.", text=text, remed=remed, rem_note="Decoding practice")
    else:
        opts = place(list(options), ans[0], k)
        L.sc(phase, obj, "Read each word. Tap the right word.", prompt, opts, ans[0], why, tags,
             hint=hint or "Sound out each word.", text=text, remed=remed, rem_note="Decoding practice")
    L.exercises[-1]["x_logic"] = {"kind": kind, "target": target, "expected": sorted(ans)}
