"""Stage 02 - Digraphs and consonant blends. DRAFT pilot lessons L02-01 and L02-02 only.

Consonant blends (e.g. st, bl, nd) and the rest of Stage 02 are NOT authored in this pilot.
Pilot words are 3-sound words (CVC with a digraph) so that no blend is needed.
"""
from lib import *
from reading_path import add_path
from phonics_helpers import *
from stage01 import ph

S = "S02"


def build_rubrics():
    add_rubric("RUB-S02-WORD", S, "Writing a dictated word that contains a digraph (sh, ch, ck, ff, ll, ss, zz)",
               [("every_sound", "Every sound has a code (digraph counts as ONE sound)", ["Two or more sounds missing", "One sound missing", "All sounds have a code"]),
                ("digraph", "Uses the correct digraph for the sound (sh, ch, ck, ff, ll, ss, zz)", ["Uses single letters instead of the digraph", "Digraph partly right", "Correct digraph"]),
                ("order", "Letters in the right order", ["Mostly wrong", "One swap", "Correct"]),
                ("legible", "Letters readable; digraph letters are not split by a space", ["Hard to read", "Readable", "Clear"])],
               ["Single letter for a digraph sound (e.g. 'dis' for dish)", "Writing 'k' or 'c' at the end instead of 'ck' (e.g. 'duk')", "Single l/s/f at the end of short words (e.g. 'bel')", "Spaces inside a digraph"],
               "Count sounds on fingers (a digraph is ONE tap), underline each digraph with a 'sound button', then compare with the model.",
               "You used the right digraph and a code for every sound.", "Tap the sounds again. Which two letters make ONE sound in this word?",
               "7 of 8 per word")
    add_rubric("RUB-S02-SENT", S, "Writing a dictated sentence with digraph words, tricky words and names",
               [("capital", "Capital letter at the start and for names", ["Missing", "Some", "All"]),
                ("spaces", "Spaces between words", ["None", "Some", "All"]),
                ("endmark", "End mark", ["Missing", "Present"]),
                ("digraphs", "Digraph words spelled correctly", ["Most wrong", "Some wrong", "All correct"]),
                ("tricky", "Tricky words spelled correctly (she, the, to, was...)", ["Most wrong", "Some wrong", "All correct"]),
                ("legible", "Letters readable", ["Hard to read", "Readable", "Clear"])],
               ["Missing capital for a name (Jack, Chad)", "Tricky word spelled by sound", "Digraph written as single letters"],
               "Say the sentence, count the words, write word by word. After writing, re-read touching each word; check digraph words and tricky words last.",
               "Your sentence has a capital, spaces, an end mark and the right digraphs.", "Read it back, touching each word. Check the names, the digraph words and the tricky words.",
               "8 of 11")


def ex_sound_count(L, phase, obj, word, remed):
    n = len(LEX[word]["pairs"])
    L.sc(phase, obj, "Count the sounds in this word.", "How many sounds are in this word?", ["2", "3", "4"], str(n),
         f"The word {word} has {dict([(2, 'two'), (3, 'three'), (4, 'four')])[n]} sounds. Two letters can make one sound.", skill("phonics.segmenting"),
         hint="Tap one finger for each sound. Two letters that make one sound are one tap.", text=[word], remed=remed, rem_note="Segmenting",
         audio=a_word(word, L.lid), target={"kind": "word", "text": word}, word=word, interaction="count_sounds")
    L.exercises[-1]["x_logic"] = {"kind": "sound_count", "target": str(n), "word": word, "expected": [str(n)]}


def l02_01():
    L = Lesson("L02-01", S, "Two letters, one sound: sh and ch",
               ["Know that sh and ch are two letters that make ONE sound.",
                "Choose the digraph that makes a sound you hear.",
                "Read CVC words that contain sh or ch.",
                "Count the sounds in words with a digraph and spell them.",
                "Read the tricky word 'she' and a six-sentence story.",
                "Write words with sh and ch and a dictated sentence."],
               ["L01-07"], "All single-letter codes (one sound each); s as /z/; tricky words a, I, the, to, no, go, he, we, me, be, was; sentence writing.",
               "Codes: sh->/ʃ/, ch->/tʃ/ (digraphs). Tricky word: she. Skill: sound counting with digraphs.",
               "L01-07: s as /z/; reading a story; Stage 01 codes.")
    L.block("intro", "What you will learn", "Today you will learn two pairs of letters. Each pair makes one sound.", "intro")
    p7 = LESSONS["L01-07"]
    L.sc("review", 3, "Listen. Tap the word you hear.", "Which word do you hear?", place(["was", "wax", "wag"], "was", 1), "was",
         "You heard was. It is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=p7.tb["was"], rem_note="Review of L01-07", audio=a_word("was", L.lid), listen=True, word="was")
    ex_phon(L, "review", 2, "final", ph("x"), ["fox", "fog", "fin"], p7.tb["blend"], k=0)
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    dg = L.block("explanation", "Two letters, one sound",
                 "Sometimes two letters stand together and make one sound. In ship there are four letters but only three sounds.",
                 "teach", examples=["ship", "chip"], view="digraph", play=[a_word("ship", L.lid)], assets=sound_ids(L, "ship"),
                 meta={"words": [{"word": "ship", "graphemes": ["sh", "i", "p"]}, {"word": "chip", "graphemes": ["ch", "i", "p"]}]},
                 adult="Put one finger under sh: two letters, one tap, one sound. Then tap i and p.")
    L.__dict__.setdefault("tb", {})["digraph"] = dg
    for gr, p in [("sh", "/ʃ/"), ("ch", "/tʃ/")]:
        teach_block(L, gr, p)
    tricky_block(L, ["she"])
    blend_audio(L, ["ship", "shop", "dish", "fish", "chip", "chin"])
    worked_blend(L, [("ship", ["sh", "i", "p"]), ("dish", ["d", "i", "sh"]), ("chop", ["ch", "o", "p"]), ("much", ["m", "u", "ch"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    ex_listen_letter(L, "guided", 1, "sh", "/ʃ/", ["ch", "s"], tb["sh"], k=0); g.append(L.exercises[-1]["exercise_id"])
    ex_listen_letter(L, "guided", 1, "ch", "/tʃ/", ["sh", "c"], tb["ch"], k=1); g.append(L.exercises[-1]["exercise_id"])
    ex_match_keywords(L, "guided", 1, [("sh", "ship"), ("ch", "chip")], tb["sh"]); g.append(L.exercises[-1]["exercise_id"])
    ex_sound_count(L, "guided", 3, "ship", dg); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "shop", ["sh", "o", "p"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "chin", ["ch", "i", "n"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "dish", ["d", "i", "sh"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_sentence_build(L, "guided", 5, "She got a fish.", tb["she"]); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these together. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 2, "initial", ph("sh"), ["shed", "bed", "red"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "final", ph("sh"), ["dish", "dig", "did"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "rhyme", "chip", ["ship", "chop", "chin"], bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "has_grapheme", "sh", ["fish", "chip", "shop", "chat"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 4], "Chad and Mom go to the ___.", ["shop", "chop", "shut"], "shop", "You can go to a shop.", bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 4], "The fish is in the ___.", ["dish", "dash", "did"], "dish", "A fish can be in a dish.", bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 2, "chop", ["chop", "shop", "chip"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    L.sc("independent", 4, "Listen. Tap the word you hear.", "Which word do you hear?", place(["she", "shed", "shin"], "she", 2), "she",
         "You heard she. It is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=tb["she"], rem_note="Tricky word 'she'", audio=a_word("she", L.lid), listen=True, word="she"); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "fish", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "independent", 5, "She got a fish.", 1, tb["she"]); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("Chad and the fish", "Chad and Mom go to the shop. Chad got a pet fish. Mom got a big dish. She got the fish in the dish. Mom and Chad got in the van. Chad and Mom had a chat.",
                   "Natural and coherent: a short trip to a shop with a clear sequence. 'She got the fish in the dish' uses 'got' to mean 'put' - consider whether this idiom is clear enough for beginners. Needs human judgement.",
                   "Chad and Mom at a shop with a pet fish and a dish; then in a van")
    q = L.passage_q("reading", 4, "Read the story. Tap the answers.", pb,
                    [("Who got a pet fish?", ["Chad", "Mom", "Dad"], "Chad", "The story says Chad got a pet fish."),
                     ("What did Mom get?", ["a big dish", "a big ship", "a big fish"], "a big dish", "The story says Mom got a big dish."),
                     ("Where did Mom put the fish?", ["in the dish", "in the shed", "in the mud"], "in the dish", "The story says she got the fish in the dish. She put it there."),
                     ("Who had a chat?", ["Chad and Mom", "Mom and Dad", "Chad and the fish"], "Chad and Mom", "The last sentence says Chad and Mom had a chat.")],
                    "Read each sentence slowly and find the answer.", skill("reading.fluency.accuracy", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the story", "Read, then answer.")
    w = []
    write_words(L, 5, ["ship", "chip", "dish"], bl, rubric="RUB-S02-WORD"); w.append(L.exercises[-1]["exercise_id"])
    write_sentence(L, 5, "She got a fish.", tb["she"], rubric="RUB-S02-SENT"); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Listen, then write.")
    a = []
    ex_listen_letter(L, "assessment", 1, "ch", "/tʃ/", ["sh", "t"], tb["ch"], k=2); a.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "assessment", 2, "chin", ["chin", "shin", "chip"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "initial", ph("ch"), ["chop", "shop", "top"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 3, "rush", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_sound_count(L, "assessment", 3, "chop", dg); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Show what you know.")
    L.block("summary", "Summary and next step", "sh and ch are digraphs: two letters, one sound. You read a story and wrote a sentence. Next: ck, ff, ll, ss, zz.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on sh vs ch: replay both new-code blocks and mouth images (sh: lips forward, air flows; ch: starts with a stop). Wrong on counting sounds: repeat the digraph explanation with tiles."
    L.d["x_known_gaps"] = ["Only sh and ch of the Stage 02 digraphs are taught here; th, qu, ng, nk and consonant blends are not authored."]
    return L


def l02_02():
    L = Lesson("L02-02", S, "Double letters at the end: ck, ff, ll, ss, zz",
               ["Know that ck, ff, ll, ss and zz are two letters that make ONE sound at the end of a short word.",
                "Read CVC words that end in ck, ff, ll, ss or zz.",
                "Count the sounds in these words and spell them with the right ending.",
                "Read a story that uses these words and answer questions.",
                "Write words with these endings and a dictated sentence."],
               ["L02-01"], "Digraphs sh, ch; counting sounds with digraphs; tricky word she; sentence writing.",
               "Codes: ck->/k/, ff->/f/, ll->/l/, ss->/s/, zz->/z/ (digraphs at the end of a short word).",
               "L02-01: digraphs sh and ch; sound counting.")
    L.block("intro", "What you will learn", "Today you will learn five more pairs of letters. They come at the end of short words.", "intro")
    p1 = LESSONS["L02-01"]
    L.sc("review", 3, "Listen. Tap the word you hear.", "Which word do you hear?", place(["she", "shed", "shin"], "she", 0), "she",
         "You heard she. It is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=p1.tb["she"], rem_note="Review of L02-01", audio=a_word("she", L.lid), listen=True, word="she")
    ex_sound_count(L, "review", 2, "chin", p1.tb["digraph"])
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    pat = L.block("explanation", "Two letters at the end",
                  "At the end of a short word, one sound is often written with two letters. The two letters make one sound.",
                  "teach", examples=["duck", "bell", "miss", "buzz", "off"], view="digraph", play=[a_word("duck", L.lid)],
                  assets=sound_ids(L, "duck"),
                  meta={"words": [{"word": w, "graphemes": g} for w, g in (("duck", ["d", "u", "ck"]), ("bell", ["b", "e", "ll"]),
                                                                          ("miss", ["m", "i", "ss"]), ("buzz", ["b", "u", "zz"]), ("off", ["o", "ff"]))]},
                  adult="This is a pattern that is often true, not a rule for every word (bus, yes and if have one letter at the end).")
    L.__dict__.setdefault("tb", {})["pattern"] = pat
    for gr, p in [("ck", "/k/"), ("ff", "/f/"), ("ll", "/l/"), ("ss", "/s/"), ("zz", "/z/")]:
        teach_block(L, gr, p)
    blend_audio(L, ["back", "duck", "off", "bell", "miss", "buzz"])
    worked_blend(L, [("duck", ["d", "u", "ck"]), ("bell", ["b", "e", "ll"]), ("miss", ["m", "i", "ss"]), ("buzz", ["b", "u", "zz"]), ("off", ["o", "ff"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    ex_match_keywords(L, "guided", 0, [("ck", "back"), ("ff", "off"), ("ll", "bell"), ("ss", "miss"), ("zz", "buzz")], pat); g.append(L.exercises[-1]["exercise_id"])
    ex_sound_count(L, "guided", 2, "duck", pat); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 2, "duck", ["d", "u", "ck"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 2, "bell", ["b", "e", "ll"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 2, "miss", ["m", "i", "ss"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "guided", 1, "duck", ["duck", "dock", "deck"], bl, k=1); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these together. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 1, "final", ph("ck"), ["duck", "dug", "dad"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 1, "rhyme", "bell", ["tell", "hill", "doll"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    L.ms("independent", 0, "Read each word. Tap ALL the right words.", "Tap ALL the words that end with two letters that are the same.",
         ["miss", "mix", "puff", "pin"], ["miss", "puff"], "Miss and puff end with the same letter twice.", skill("phonics.gpc", "decoding.word_reading"),
         hint="Look at the last two letters.", text=["miss", "mix", "puff", "pin"], remed=pat, rem_note="End-of-word pattern")
    L.exercises[-1]["x_logic"] = {"kind": "double_letter_end", "target": "double", "expected": ["miss", "puff"]}; i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 1, "has_grapheme", "ss", ["miss", "moss", "mix", "mud"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 1, "hill", ["hill", "hull", "hiss"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 2, "shell", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 2, "puff", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "independent", 4, "Jack has a red sock.", 1, pat); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("Jack and the duck", "Jack has a pet duck. The duck sat on a rock. Jack got a bell. The bell is on the duck! The duck can hop on the dock. Tick, tock, tick, tock. Jack and the duck did hop, hop, hop.",
                   "Natural and coherent for a picture-book tone; ends with a rhythmic line. Needs human judgement.",
                   "Jack with a duck wearing a bell, on a rock, then hopping on a dock")
    q = L.passage_q("reading", 3, "Read the story. Tap the answers.", pb,
                    [("What is on the duck?", ["a bell", "a rock", "a dock"], "a bell", "The story says the bell is on the duck."),
                     ("Where did the duck sit?", ["on a rock", "on a dock", "in a tin"], "on a rock", "The story says the duck sat on a rock."),
                     ("Where can the duck hop?", ["on the dock", "on a rock", "in the mud"], "on the dock", "The story says the duck can hop on the dock.")],
                    "Read each sentence slowly and find the answer.", skill("reading.fluency.accuracy", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the story", "Read, then answer.")
    w = []
    write_words(L, 4, ["duck", "buzz", "miss"], bl, rubric="RUB-S02-WORD"); w.append(L.exercises[-1]["exercise_id"])
    write_sentence(L, 4, "Jack has a pet duck.", pat, rubric="RUB-S02-SENT"); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Listen, then write.")
    a = []
    ex_listen_word(L, "assessment", 1, "rock", ["rock", "lock", "sock"], bl, k=1); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 2, "kiss", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 1, "rhyme", "duck", ["luck", "lock", "sock"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_sound_count(L, "assessment", 2, "sock", pat); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 0, "has_grapheme", "ll", ["bell", "bed", "hill", "bad"], bl, multi=True); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Show what you know.")
    L.block("summary", "Summary and next step", "ck, ff, ll, ss and zz are digraphs at the end of short words. Next (not yet authored): consonant blends and more digraphs.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on choosing the ending: replay the end-of-word pattern block and compare duck/dug, bell/bed, miss/mix. Wrong on counting sounds: repeat the sound-counting work from L02-01."
    L.d["x_known_gaps"] = ["The pattern is explained as a tendency ('often'); the full rules (e.g. when -ck is used, exceptions such as 'bus', 'yes', 'if') are not authored.",
                           "Consonant blends, th, qu, ng, nk are not authored (rest of Stage 02)."]
    return L


def build():
    build_rubrics()
    return [add_path(f()) for f in (l02_01, l02_02)]
