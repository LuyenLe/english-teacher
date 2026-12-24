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


def letters_of(g):
    """'letter s' / 'letters sh' (a digraph is never called one letter)."""
    return f"letter{'s' if len(g) > 1 else ''} {g}"


def plain_cue(cue):
    """The reviewer's mouth cue without IPA: nothing shown in the app may contain phonetic symbols."""
    for a, b in ((" accent variants such as [\u0254] in dog/log/fog are accepted.", " a slightly different vowel in dog, log and fog is accepted."),
                 ("Like /s/ but", "Like the sound of s but"), ("/k/ then /s/ together", "the sound of k, then the sound of s, close together"),
                 (": /z/ (voice on)", ", the same as z (voice on)"), (": /t/ + /\u0283/ said as one quick sound", ", said as one quick sound")):
        cue = cue.replace(a, b)
    assert not IPA.search(cue), cue
    return cue


SAME_AS = {"k": "c", "ck": "k", "ff": "f", "ll": "l", "ss": "s", "zz": "z"}


def teach_block(L, g, p):
    x = gpc(g, p)
    second = g == "s" and p == "/z/"
    s1 = "" if len(g) > 1 else "s"
    kw = x["keyword"]
    pairs = LEX[kw]["pairs"]
    pos = next(i for i, pr in enumerate(pairs) if pr == (g, p))
    if second:
        say = "At the end of some words, the letter s has a second sound. Listen."
    elif g in SAME_AS:
        say = f"The {letters_of(g)} make{s1} the same sound as {SAME_AS[g]}. Listen."
    elif len(g) > 1:
        say = f"Two letters, one sound. The {letters_of(g)} make this sound. Listen."
    else:
        say = f"The {letters_of(g)} makes this sound. Listen."
    body = say + " " + f"You can hear it in the word {kw}."
    snd, wd = a_phoneme(g, p, L.lid), a_word(kw, L.lid)
    bid = L.block("explanation", f"New sound: {g}", body, "teach", examples=[kw],
                  assets=[snd, wd, a_mouth(g if not second else "s-z", L.lid)],
                  meta={"x_gpc": f"{g}->{p}", "grapheme": g, "keyword": kw,
                        "position": "start" if pos == 0 else ("end" if pos == len(pairs) - 1 else "middle"), "position_index": pos},
                  view="sound", say=say, play=[snd, wd],
                  adult={"en": plain_cue(x["mouth_cue"]), "vi": vi(x["mouth_cue"])})
    L.__dict__.setdefault("tb", {})["s/z" if second else g] = bid
    return bid


def formation_block(L, letters):
    cues = " / ".join(f"{x}: {FORMATION[x]}" for x in letters)
    bid = L.block("image", "How to write the letters", "Say the cue while you write. Cues: " + cues, "teach",
                  assets=[a_form(x, L.lid) for x in letters], view="formation", meta={"letters": list(letters)},
                  say="Watch how to write the letter. Then trace it with your finger.",
                  adult="Say each step aloud while the learner traces. Check the start point and the direction first, the shape second.")
    L.__dict__.setdefault("tb", {})["formation"] = bid
    return bid


def sound_ids(L, w):
    return [a_phoneme(g, p, L.lid) for g, p in LEX[w.lower()]["pairs"]]


def blend_audio(L, words):
    ids = [a_word(w, L.lid) for w in words] + [x for w in words for x in sound_ids(L, w)]
    return L.block("audio", "Listen: sounds, then the word", "Listen to the sounds one by one. Then listen to the whole word.",
                   "worked_example", examples=words, assets=list(dict.fromkeys(ids)), view="listen_blend",
                   adult="Say the sounds one at a time without adding 'uh', then say the whole word. The learner only listens here.")


def worked_blend(L, entries):
    """entries: list of (word, [graphemes])"""
    ex = [" - ".join(gs) + "  ->  " + w for w, gs in entries]
    ids = [a_word(w, L.lid) for w, _ in entries] + [x for w, _ in entries for x in sound_ids(L, w)]
    bid = L.block("example", "Blend the sounds", ("Point to the letters and say each sound." if any(has_pair(w) for w, _ in entries) else "Touch each letter and say its sound.")
                  + " Then slide the sounds together and say the word.",
                  "worked_example", examples=ex, assets=list(dict.fromkeys(ids)), view="blend",
                  meta={"words": [{"word": w, "graphemes": gs} for w, gs in entries]},
                  adult="To spell, go the other way: say the word, say each sound, then write one letter (or one pair of letters) for each sound.")
    L.__dict__.setdefault("tb", {})["blend"] = bid
    return bid


# Which letters of a tricky word do NOT follow the taught codes (0-based), for the heart mark. From the TRICKY notes in gpc_data.
HEART = {"a": [0], "I": [0], "the": [0, 1, 2], "to": [1], "no": [1], "go": [1], "he": [1], "we": [1], "me": [1], "be": [1],
         "was": [1, 2], "she": [2]}


def tricky_block(L, words):
    bid = L.block("explanation", "Tricky words", "Some words have a part that does not follow the sounds you know. "
                  "We mark that part with a heart and learn the whole word by heart.",
                  "teach", examples=list(words), assets=[a_word(w, L.lid) for w in words],
                  meta={"x_tricky_words": list(words), "words": [{"word": w, "heart": HEART[w]} for w in words],
                        "x_reviewer_notes": [f"{w} {TRICKY[w][1]} - {TRICKY[w][2]}" for w in words]},
                  view="tricky",
                  adult="Point to the heart letters: this part must be remembered. The other letters say the sounds already taught.")
    for w in words:
        L.__dict__.setdefault("tb", {})[w] = bid
    return bid


# exercises -------------------------------------------------------------
def has_pair(word):
    """True when two letters in the word stand for one sound (sh, ck, ll): then "each letter" would be wrong teaching."""
    return any(len(g) > 1 for g, _ in LEX[word.lower()]["pairs"])


def ex_listen_letter(L, phase, obj, g, p, dis, remed, k=0):
    opts = place([g] + dis, g, k)
    x = gpc(g, p)
    two = any(len(o) > 1 for o in opts)
    instr = "Listen. Tap the letters that make this sound." if two else "Listen. Tap the letter that makes this sound."
    L.sc(phase, obj, instr, "Which letters make this sound?" if two else "Which letter makes this sound?", opts, g,
         f"The {letters_of(g)} make{'' if len(g) > 1 else 's'} this sound, as in {x['keyword']}.", skill("phonics.gpc"),
         hint=f"Say the sound yourself, then look at {'the letters' if two else 'each letter'}.", text=[], remed=remed, rem_note=f"Teaches {g}->{p}",
         audio=a_phoneme(g, p, L.lid), listen=True, word=x["keyword"])
    L.gr(opts)


def ex_listen_word(L, phase, obj, word, options, remed, k=0, tags=None):
    opts = place(options, word, k)
    L.sc(phase, obj, "Listen. Tap the word you hear.", "Which word do you hear?", opts, word,
         f"You heard {word}. " + ("Look at the letters and say each sound." if has_pair(word) else "Look at each letter and say its sound."), tags or skill("decoding.word_reading", "phonemic.awareness"),
         hint="Sound out each word and compare.", remed=remed, rem_note="Blending practice", audio=a_word(word, L.lid), listen=True, word=word)


def ex_dict_word(L, phase, obj, word, remed, hint=None):
    hint = hint or f"Say the word. Say each sound. Then choose {'the letters' if has_pair(word) else 'a letter'} for each sound."
    L.fill(phase, obj, "Listen. Spell the word you hear.", "Spell the word.", [word],
           f"The word is {word}.", skill("phonics.encoding", "writing.spelling"),
           hint=hint, audio=a_word(word, L.lid), remed=remed, rem_note="Encoding practice", word=word)


def ex_dict_sent(L, phase, obj, sentence, n, remed):
    L.fill(phase, obj, "Listen. Write the sentence you hear. Start with a capital letter and end with a mark.", "Write the sentence.", [sentence],
           f"The sentence is: {sentence}", skill("writing.dictation", "writing.sentence"), hint="Say the sentence again. Count the words.",
           audio=a_sent(sentence, L.lid), remed=remed, rem_note="Sentence dictation", interaction="write_sentence")


def ex_build(L, phase, obj, word, graphemes, remed):
    L.order(phase, obj, "Listen. Build the word you hear.", "Build the word you hear.", graphemes,
            f"The word is {word}. " + ("The letter x says two sounds together." if "x" in graphemes else f"It has {len(graphemes)} sounds."), skill("phonics.segmenting", "phonics.encoding"),
            hint="Say the word slowly. Which sound do you hear first?", text=[word], remed=remed, rem_note="Segmenting and spelling",
            audio=a_word(word, L.lid), word=word)
    L.gr(graphemes)


def ex_match_keywords(L, phase, obj, pairs, remed):
    """Each word must fit exactly ONE of the letters (L01-01-07 once had four correct answers)."""
    pos = {}
    for g, w in pairs:
        pr = [x for x, _ in _pairs(w)]
        pos[w] = pr
    starts = all(pos[w][0] == g for g, w in pairs)
    ends = all(pos[w][-1] == g for g, w in pairs)
    for g, w in pairs:
        snd = [p for _, p in _pairs(w)]
        mine = {h: next(p for x, p in _pairs(v) if x == h) for h, v in pairs}
        fits = [h for h, _ in pairs if mine[h] == (snd[0] if starts else snd[-1] if ends else mine[h] if mine[h] in snd else None)]
        assert fits == [g], (L.lid, "matching is not unique", w, fits)
    two = any(len(g) > 1 for g, _ in pairs)
    thing = "the letters" if two else "each letter"
    how = "starts with that sound" if starts else ("ends with that sound" if ends else "has that sound")
    L.match(phase, [0, 1] if obj == 1 else obj, f"Match {thing} to the word that {how}.",
            "Match the letters and the word." if two else "Match the letter and the word.", pairs,
            f"Each word {how}.", skill("phonics.gpc"),
            text=[p[1] for p in pairs], remed=remed, rem_note="Letter-sound keywords",
            hint="Read each word. Listen for the sound.")
    L.gr([p[0] for p in pairs])
    L.exercises[-1]["x_logic"] = {"kind": "match_unique", "target": "start" if starts else "end" if ends else "any", "expected": []}


def ex_sentence_build(L, phase, obj, sentence, remed):
    words = sentence.split(" ")
    L.order(phase, obj, "Put the words in order to make a sentence.", "Build the sentence.", words,
            f"The sentence is: {sentence}", skill("writing.sentence", "reading.sentence"),
            hint="A sentence starts with a capital letter and ends with a mark.", text=[sentence], remed=remed, rem_note="Sentence construction",
            interaction="build_sentence")


def cloze(L, phase, obj, template, options, answer, why, remed, k=0):
    opts = place(options, answer, k)
    L.sc(phase, obj, "Read the sentence. Tap the word that fits.", template, opts, answer, why,
         skill("reading.sentence", "comprehension.vocabulary"), hint="Read the sentence with each word. Which one makes sense?",
         text=[template.replace("___", o) for o in opts], remed=remed, rem_note="Reading sentences",
         say="Read the sentence. Tap the word that fits.", target={"kind": "line", "text": template})


def write_letters(L, obj, letters, remed, rubric="RUB-S01-LETTER"):
    L.written("writing", obj, "Write each letter three times. Say the steps as you write.",
              "Write each letter three times on the line, saying the cue as you write: " + ", ".join(letters) + ".",
              rubric, [" ".join(x * 3 for x in letters)], ["Wrong start point or direction", "Reversed letters", "Letters floating above the line"],
              "Trace the model three times while saying the cue, then copy once from memory.", skill("writing.letter_formation"),
              remed=remed, assets=[a_form(x, L.lid) for x in letters if len(x) == 1], mode="letters")
    L.exercises[-1]["x_letters"] = list(letters)


def write_words(L, obj, words, remed, rubric="RUB-S01-WORD"):
    L.written("writing", obj, "Listen to each word. Then write it.",
              f"Listen and write. There are {len(words)} words.", rubric, [", ".join(words)],
              ["A sound has no letter (missing letter)", "Letters in the wrong order", "A letter reversed"],
              "Say the word slowly, tap one finger per sound, then write one letter (or digraph) for each tap.",
              skill("writing.spelling", "phonics.encoding"), text=words, remed=remed, assets=[a_word(w, L.lid) for w in words],
              mode="dictate_words", items=[{"text": w, "audio": a_word(w, L.lid)} for w in words])


def write_sentence(L, obj, sentence, remed, rubric="RUB-S01-SENT"):
    n = len(sentence.split(" "))
    L.written("writing", obj, "Listen to the sentence. Then write it.",
              f"Listen and write the sentence. It has {n} words.", rubric, [sentence],
              ["No capital letter at the start", "No mark at the end", "No spaces between words"],
              "Say the sentence, count the words on your fingers, then write one word at a time with a finger space between words.",
              skill("writing.dictation", "writing.sentence"), text=[sentence], remed=remed, assets=[a_sent(sentence, L.lid)],
              mode="dictate_sentence", items=[{"text": sentence, "audio": a_sent(sentence, L.lid)}])
    # Capital forms are not taught yet (L00-07 is planned): the app shows a model of each capital the sentence needs (c6).
    L.exercises[-1]["x_capital_models"] = sorted({c for c in sentence if c.isupper()})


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
    zs = kind == "final" and target == "/z/"
    sound = kind in ("initial", "final", "medial")
    verb = {"initial": ("starts with this sound", "start with this sound"), "final": ("ends with this sound", "end with this sound"),
            "medial": ("has this sound in the middle", "have this sound in the middle"),
            "rhyme": ("rhymes with this word", "rhyme with this word"),
            "end_letter": ("ends with this letter", "end with this letter"),
            "has_grapheme": ("has these letters", "have these letters")}[kind]
    prompt = f"Tap ALL the words that {verb[1]}." if multi else f"Which word {verb[0]}?"

    def detail(w):
        pr = _pairs(w)
        if kind == "initial": return f"{w} starts with {pr[0][0]}"
        if zs: return f"{w} ends with {pr[-1][0]}, and here it says its buzzing sound"
        if kind == "final": return f"{w} ends with {pr[-1][0]}"
        if kind == "medial": return f"{w} has {pr[1][0]} in the middle"
        if kind == "rhyme":
            z = " The letter s says its buzzing sound in both." if pr[-1] == ("s", "/z/") else ""
            return f"{target} and {w} end with the same sounds.{z}".rstrip(".")
        if kind == "end_letter": return f"{w} ends with the letter {target}"
        return f"{w} has the {letters_of(target)}"
    why = " ".join(x[0].upper() + x[1:] + "." for x in map(detail, ans))   # each one is a sentence, so it starts with a capital
    tags = skill("phonics.gpc", "decoding.word_reading") + (skill("phonemic.awareness") if sound or kind == "rhyme" else [])
    text = list(options) + ([target] if kind == "rhyme" else [])
    if sound:
        g0 = next(g for o in options for g, p in _pairs(o) if p == target)
        kw = dict(stimulus=[a_phoneme(g0, target, L.lid)])
        audio = kw["stimulus"][0]
    elif kind == "rhyme":
        audio, kw = a_word(target, L.lid), dict(target={"kind": "word", "text": target})
    else:
        audio, kw = None, dict(target={"kind": "grapheme", "text": target})
    h = hint or {"rhyme": "Read each word. Listen to the end of the word.", "has_grapheme": "Look for the letters in each word."}.get(kind, "Sound out each word.")
    if multi:
        L.ms(phase, obj, "Read each word. Tap ALL the right words.", prompt, list(options), ans, why, tags,
             hint=h, text=text, remed=remed, rem_note="Decoding practice", audio=audio, **kw)
    else:
        opts = place(list(options), ans[0], k)
        L.sc(phase, obj, "Read each word. Tap the right word.", prompt, opts, ans[0], why, tags,
             hint=h, text=text, remed=remed, rem_note="Decoding practice", audio=audio, **kw)
    L.exercises[-1]["x_logic"] = {"kind": kind, "target": target, "expected": sorted(ans)}
