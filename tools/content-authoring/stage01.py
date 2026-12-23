"""Stage 01 - Basic phonics and CVC decoding. DRAFT pilot lessons L01-01..L01-07.

Order of codes (AUTHORING RECOMMENDATION, not a curriculum requirement):
  L01-01 s a t p | L01-02 i n m d | L01-03 g o c k | L01-04 e u r h | L01-05 b f l j |
  L01-06 v w y z x | L01-07 s as /z/.  Words are VC/CVC only.
"""
from lib import *
from phonics_helpers import *

S = "S01"


def ph(g, nth=0):
    return [x["phoneme"] for x in GPCS if x["grapheme"] == g][nth]


def prev_block(lid, label):
    return LESSONS[lid].tb[label]


def build_rubrics():
    add_rubric("RUB-S01-LETTER", S, "Forming the lower-case letters taught in a Stage 01 lesson",
               [("start", "Starts at the right point and follows the stroke order in the cue", ["Different start/order", "Partly follows the cue", "Follows the cue"]),
                ("shape", "Shape is clear and closed or open where it should be", ["Hard to recognise", "Recognisable, small errors", "Clear"]),
                ("size", "Sits on the line; tall letters (b d f h k l t) are taller than short letters", ["Floating or crossing the line", "Mostly on the line", "On the line, correct heights"]),
                ("orient", "Not reversed (b/d, p/q, s, g, j)", ["Reversed", "Correct"])],
               ["b/d and p/q reversals", "s written backwards", "Letters not sitting on the line", "Circle letters (a, d, g, o, c) started at the bottom"],
               "Trace the model three times saying the cue; then write it with eyes closed on the table; then on the line.",
               "Your letters have the right shape and size.", "Look at the cue again and trace the letter before you write it.",
               "per letter: 6 of 8 (PROPOSAL)")
    add_rubric("RUB-S01-WORD", S, "Writing a dictated CVC word (adult checks; learner self-check allowed)",
               [("every_sound", "Every sound in the word has a letter (no missing sound)", ["Two or more sounds missing", "One sound missing", "All sounds have a letter"]),
                ("order", "Letters are in the right order", ["Mostly wrong order", "One swap", "Correct"]),
                ("code", "Taught codes are used for each sound (e.g. c or k for /k/ as in the word)", ["Several wrong codes", "One wrong code", "All correct"]),
                ("legible", "Letters are readable and not reversed", ["Hard to read", "Readable, some errors", "Clear"])],
               ["Missing middle vowel (e.g. 'st' for sit)", "Reversed letters", "Spelling /k/ with the wrong letter (kat for cat)"],
               "Segment together: say the word, tap one finger per sound, write one letter per tap. Compare with the model and fix ONE thing at a time.",
               "You wrote a letter for every sound.", "Say the word slowly again. Tap each sound. Is there a letter for each tap?",
               "7 of 8 per word (PROPOSAL)")
    add_rubric("RUB-S01-SENT", S, "Writing a dictated sentence of 3-6 words using taught codes and tricky words",
               [("capital", "Starts with a capital letter (and names have a capital)", ["No capital", "Capital present"]),
                ("spaces", "Spaces between words", ["No spaces", "Some spaces", "Spaces between all words"]),
                ("endmark", "Ends with the right mark", ["No end mark", "Mark present"]),
                ("words", "All words spelled correctly (tricky words learned by heart)", ["Many errors", "1-2 errors", "All correct"]),
                ("legible", "Letters are readable", ["Hard to read", "Readable", "Clear"])],
               ["Missing capital or full stop", "Words run together", "Tricky word spelled by sound (e.g. 'tha' for the)"],
               "Hold the sentence in your head, say it, count the words, write word by word, then re-read touching each word. Fix one type of error at a time.",
               "You wrote the sentence with a capital, spaces and an end mark.", "Read your sentence back, touching each word. Check the capital, the spaces and the end mark.",
               "8 of 10 (PROPOSAL)")
    add_rubric("RUB-S01-OWN", S, "Writing one sentence of your own from a word bank",
               [("idea", "Says one complete idea that makes sense", ["Not a complete idea", "Complete but unclear", "Complete and clear"]),
                ("capital", "Capital letter at the start", ["No", "Yes"]),
                ("spaces", "Spaces between words", ["No spaces", "Some spaces", "All words separate"]),
                ("endmark", "End mark", ["No", "Yes"]),
                ("words", "Words from the bank spelled correctly", ["Many errors", "1-2 errors", "All correct"])],
               ["Words in the wrong order so the idea is unclear", "Missing capital or end mark"],
               "Re-read your sentence aloud: does it sound right? Then check the capital, spaces and end mark.",
               "Your sentence says a complete idea.", "Read it aloud. Does it make sense? Check the capital letter, spaces and end mark.",
               "9 of 12 (PROPOSAL)")


# ------------------------------------------------------------------ L01-01
def l01_01():
    L = Lesson("L01-01", S, 5, "First sounds: s, a, t, p",
               ["Learn the sound each new letter makes (/s/, /æ/, /t/, /p/): hear it, say it, and link it to a keyword word.",
                "Choose the letter that makes a sound you hear (s, a, t, p).",
                "Blend sounds from left to right to read the words at, sat, pat, tap and sap.",
                "Segment words into sounds and spell them with letters (at, sat, pat, tap, sap).",
                "Form the letters s, a, t and p."],
               ["L00-04"], "Letter names and shapes of s, a, t, p; reading direction left to right; the idea of a word.",
               "Codes: s->/s/, a->/æ/, t->/t/, p->/p/. Skills: blending, segmenting, encoding of VC/CVC words; letter formation.",
               "L00-01 direction; L00-03/04 letter names and shapes.")
    L.block("intro", "What you will learn", "Letters make sounds. Today you will learn four letter-sounds and use them to read and spell your first words: at, sat, pat, tap, sap.", "intro")
    r = [L.sc("review", 0, "Tap one answer.", "In what direction do we read the letters in a word?", ["From left to right", "From right to left"], "From left to right",
              "We read letters in a word from left to right, like a line of print.", skill("print.concepts"), text=[],
              remed=LESSONS["L00-01"].d["blocks"][2]["block_id"], rem_note="Review of L00-01"),
         L.sc("review", 0, "Listen. Tap the letter you hear.", "Which letter is it?", place(["p", "q", "b"], "p", 1), "p", "This is the letter p.",
              skill("alphabet.letter_names"), text=[], remed=LESSONS["L00-04"].d["blocks"][1]["block_id"], rem_note="Review of letter names",
              audio="AUD-LN-p", listen=True)]
    L.exblock("review", r, "Warm-up", "Remember what you learned before.")
    for g, p in [("s", "/s/"), ("a", "/æ/"), ("t", "/t/"), ("p", "/p/")]:
        teach_block(L, g, p)
    formation_block(L, "satp")
    blend_audio(L, ["at", "sat", "pat", "tap", "sap"])
    worked_blend(L, [("at", ["a", "t"]), ("sat", ["s", "a", "t"]), ("pat", ["p", "a", "t"]), ("tap", ["t", "a", "p"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    for i, (gr, p, dis) in enumerate([("s", "/s/", ["t", "p"]), ("a", "/æ/", ["s", "p"]), ("t", "/t/", ["p", "a"]), ("p", "/p/", ["t", "s"])]):
        ex_listen_letter(L, "guided", 1, gr, p, dis, tb[gr], k=i); g.append(L.exercises[-1]["exercise_id"])
    ex_match_keywords(L, "guided", 1, [("s", "sat"), ("a", "at"), ("t", "tap"), ("p", "pat")], tb["s"]); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "sat", ["s", "a", "t"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "tap", ["t", "a", "p"], bl); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these with help. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 2, "initial", "/s/", ["tap", "sat", "at"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "final", "/t/", ["sap", "pat", "tap"], bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "rhyme", "sat", ["pat", "tap", "sap"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "final", "/t/", ["sat", "pat", "tap", "sap"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 2, "tap", ["tap", "pat", "sap"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "pat", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "sat", bl); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("Pat sat.", "Pat sat.", "CAPTION ONLY: four letters give too few words for a natural passage; use an illustrated caption. Proposal: do not force a longer text at this stage.",
                   "A child called Pat sitting on a mat", kind="decodable_caption")
    q = L.passage_q("reading", 2, "Read the sentence. Tap the answer.", pb, [("Who sat?", ["Pat", "at", "tap"], "Pat", "The sentence says Pat sat.")],
                    "Read each word, then the whole sentence.", skill("reading.sentence", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the caption", "Read the sentence and answer.")
    w = []
    write_letters(L, 4, "satp", tb["formation"]); w.append(L.exercises[-1]["exercise_id"])
    write_words(L, 3, ["at", "sat", "pat"], bl); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Write on paper.")
    a = []
    ex_listen_letter(L, "assessment", 1, "p", "/p/", ["t", "s"], tb["p"], k=2); a.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "assessment", 2, "sat", ["sat", "sap", "pat"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "initial", "/t/", ["sat", "tap", "pat"], bl, k=1); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 3, "sap", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "rhyme", "tap", ["sap", "pat", "sat"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Try to get at least 4 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You know s, a, t, p and can read and spell at, sat, pat, tap, sap. Next: i, n, m, d.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on sound-letter items: repeat the explanation blocks and the guided listening items. Wrong on blending: repeat the worked example with letter tiles."
    L.d["x_known_gaps"] = ["Only caption-level reading (five real words); a passage is not possible without breaking naturalness.",
                           "All phoneme/word audio and mouth/formation images are MISSING."]
    return L


# ------------------------------------------------------------------ L01-02
def l01_02():
    L = Lesson("L01-02", S, 6, "More sounds: i, n, m, d",
               ["Learn the sound each new letter makes (/ɪ/, /n/, /m/, /d/): hear it, say it, and link it to a keyword word.",
                "Choose the letter that makes a sound you hear (i, n, m, d).",
                "Blend to read CVC words made from s a t p i n m d.",
                "Segment and spell CVC words made from s a t p i n m d.",
                "Read the tricky word 'a' and a short illustrated passage.",
                "Form the letters i, n, m and d."],
               ["L01-01"], "Codes s a t p; blending and segmenting CVC; formation of s a t p.",
               "Codes: i->/ɪ/, n->/n/, m->/m/, d->/d/. Tricky word: a. Skills: reading a 4-sentence passage.",
               "L01-01: s a t p; blending words with /æ/.")
    L.block("intro", "What you will learn", "Today you learn four more letter-sounds: i, n, m, d. You will read and spell more words and read your first story.", "intro")
    p1 = LESSONS["L01-01"]
    L.sc("review", 1, "Listen. Tap the letter that makes this sound.", "Which letter makes this sound?", place(["t", "p", "a"], "t", 1), "t",
         "The letter t makes the sound /t/ as in 'tap'.", skill("phonics.gpc"), text=[], remed=p1.tb["t"], rem_note="Review of L01-01",
         audio=a_phoneme("t", "/t/", L.lid), listen=True)
    L.gr(["t", "p", "a"])
    ex_phon(L, "review", 2, "initial", "/s/", ["pat", "sat", "tap"], p1.tb["blend"], k=1)
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    for gr, p in [("i", "/ɪ/"), ("n", "/n/"), ("m", "/m/"), ("d", "/d/")]:
        teach_block(L, gr, p)
    formation_block(L, "inmd")
    tricky_block(L, ["a"])
    blend_audio(L, ["sit", "pin", "man", "mad", "dad", "nap"])
    worked_blend(L, [("sit", ["s", "i", "t"]), ("pin", ["p", "i", "n"]), ("man", ["m", "a", "n"]), ("dad", ["d", "a", "d"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    for i, (gr, p, dis) in enumerate([("i", "/ɪ/", ["a", "n"]), ("n", "/n/", ["m", "s"]), ("m", "/m/", ["n", "p"]), ("d", "/d/", ["t", "p"])]):
        ex_listen_letter(L, "guided", 1, gr, p, dis, tb[gr], k=i + 1); g.append(L.exercises[-1]["exercise_id"])
    ex_match_keywords(L, "guided", 1, [("i", "sit"), ("n", "nap"), ("m", "map"), ("d", "dad")], tb["i"]); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "sit", ["s", "i", "t"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "man", ["m", "a", "n"], bl); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these with help. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 2, "initial", "/m/", ["tip", "map", "sat"], bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "final", "/n/", ["pin", "pit", "pad"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "rhyme", "pin", ["tin", "pit", "nap"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "medial", ph("i"), ["sit", "sat", "pin", "pan"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 2, "pin", ["pin", "pan", "pit"], bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    L.sc("independent", 4, "Listen. Tap the word you hear.", "Which word do you hear?", place(["at", "a", "an"], "a", 1), "a",
         "'a' is a tricky word: learn it by heart. at and an are different words.", skill("decoding.tricky_words"), remed=tb["a"], rem_note="Tricky word 'a'",
         audio=a_word("a", L.lid), listen=True); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "man", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "dip", bl); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("Tim and Pam", "Tim sat in a tin. Pam sat in a pan. Dad sat in a pit. Dan did nap.",
                   "Whimsical but coherent: each sentence states one clear event that a picture can show. Limited by an 8-letter code set; passage kept to 4 short sentences. Needs human judgement.",
                   "Four small scenes: Tim in a tin, Pam in a pan, Dad in a pit, Dan asleep")
    q = L.passage_q("reading", 4, "Read the passage. Tap the answers.", pb,
                    [("Who sat in a pan?", ["Pam", "Tim", "Dad"], "Pam", "The passage says Pam sat in a pan."),
                     ("Where did Dad sit?", ["in a pit", "in a tin", "in a pan"], "in a pit", "The passage says Dad sat in a pit."),
                     ("Who did nap?", ["Tim", "Dan", "Pam"], "Dan", "The passage says Dan did nap.")],
                    "Read each sentence slowly and find the name.", skill("reading.sentence", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the passage", "Read, then answer.")
    w = []
    write_letters(L, 5, "inmd", tb["formation"]); w.append(L.exercises[-1]["exercise_id"])
    write_words(L, 3, ["nap", "tip", "dad"], bl); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Write on paper.")
    a = []
    ex_listen_letter(L, "assessment", 1, "m", "/m/", ["n", "d"], tb["m"], k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "assessment", 2, "tin", ["tin", "tan", "tip"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "initial", "/d/", ["dip", "tip", "sip"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 3, "nap", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "medial", ph("i"), ["map", "sit", "dad"], bl, k=1); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Try to get at least 4 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You know s a t p i n m d and the tricky word 'a'. You read your first passage. Next: g, o, c, k.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on sound-letter items: repeat the new-code blocks. Wrong on reading words: replay the blending audio and repeat the worked example."
    L.d["x_known_gaps"] = ["Audio and images MISSING.", "Passage naturalness limited by the code set (needs human judgement)."]
    return L


# ------------------------------------------------------------------ L01-03
def l01_03():
    L = Lesson("L01-03", S, 7, "More sounds: g, o, c, k",
               ["Learn the sound each new letter makes (/ɡ/, /ɑ/, /k/): hear it, say it, link it to a keyword word; know that c and k both make /k/.",
                "Choose the letter(s) that make a sound you hear (g, o, c, k).",
                "Read and spell CVC words with the letters taught so far.",
                "Read the tricky words 'I' and 'the', and a four-sentence passage.",
                "Write a short dictated sentence with a capital letter and an end mark.",
                "Form the letters g, o, c and k."],
               ["L01-02"], "Codes s a t p i n m d; tricky word a; reading a passage; letter formation.",
               "Codes: g->/ɡ/, o->/ɑ/, c->/k/, k->/k/. Tricky words: I, the. Skills: sentence dictation.",
               "L01-02: i n m d; words with /ɪ/; the tricky word 'a'.")
    L.block("intro", "What you will learn", "Today: g, o, c, k. Two letters (c and k) make the same sound. You will also learn two tricky words and write a sentence.", "intro")
    p2 = LESSONS["L01-02"]
    L.sc("review", 1, "Listen. Tap the letter that makes this sound.", "Which letter makes this sound?", place(["n", "m", "i"], "n", 2), "n",
         "The letter n makes the sound /n/ as in 'nap'.", skill("phonics.gpc"), text=[], remed=p2.tb["n"], rem_note="Review of L01-02", audio=a_phoneme("n", "/n/", L.lid), listen=True)
    L.gr(["n", "m", "i"])
    ex_phon(L, "review", 2, "medial", ph("i"), ["pin", "pan", "pad"], p2.tb["blend"], k=0)
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    for gr, p in [("g", "/ɡ/"), ("o", "/ɑ/"), ("c", "/k/"), ("k", "/k/")]:
        teach_block(L, gr, p)
    formation_block(L, "gock")
    tricky_block(L, ["I", "the"])
    blend_audio(L, ["got", "dog", "cat", "cot", "kid", "can"])
    worked_blend(L, [("dog", ["d", "o", "g"]), ("cat", ["c", "a", "t"]), ("kid", ["k", "i", "d"]), ("got", ["g", "o", "t"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    ex_listen_letter(L, "guided", 1, "g", "/ɡ/", ["d", "c"], tb["g"], k=0); g.append(L.exercises[-1]["exercise_id"])
    ex_listen_letter(L, "guided", 1, "o", "/ɑ/", ["a", "g"], tb["o"], k=1); g.append(L.exercises[-1]["exercise_id"])
    L.ms("guided", 1, "Listen. Tap ALL the letters that can make this sound.", "Which letters can make this sound?", ["c", "g", "k", "o"], ["c", "k"],
         "Both c and k can make the sound /k/. You will see c in 'cat' and k in 'kid'.", skill("phonics.gpc"),
         hint="Two letters make this sound.", text=[], remed=tb["c"], rem_note="c and k", audio=a_phoneme("c", "/k/", L.lid))
    L.gr(["c", "g", "k", "o"]); g.append(L.exercises[-1]["exercise_id"])
    ex_match_keywords(L, "guided", 1, [("g", "got"), ("o", "on"), ("c", "cat"), ("k", "kid")], tb["g"]); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "dog", ["d", "o", "g"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "cat", ["c", "a", "t"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_sentence_build(L, "guided", 4, "Tom got a dog.", tb["the"]); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these with help. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 2, "initial", ph("g"), ["cot", "got", "pot"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "final", ph("g"), ["dog", "dot", "dip"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "rhyme", "cot", ["pot", "cat", "cod"], bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "medial", ph("o"), ["dog", "cat", "pot", "kid"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 3], "Tom can nap on a ___.", ["cot", "cat", "cap"], "cot", "A cot is a small bed: Tom can nap on a cot.", bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 3], "The ___ can dig.", ["dog", "dig", "dot"], "dog", "A dog can dig. 'The dig' and 'the dot' do not make sense here.", bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 2, "cap", ["cap", "cat", "cop"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    L.sc("independent", 3, "Listen. Tap the word you hear.", "Which word do you hear?", place(["the", "tap", "tin"], "the", 2), "the",
         "'the' is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=tb["the"], rem_note="Tricky word 'the'", audio=a_word("the", L.lid), listen=True); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "dog", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "independent", 4, "Tom got a dog.", 1, tb["the"]); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("Tom's pets", "Tom got a cat and a dog. The cat sat on a mat. The dog can dig. Tom can nap on a cot.",
                   "Natural and coherent: a child and two pets, each sentence shows one action. Needs human judgement.",
                   "Tom with a cat on a mat, a dog digging, and a cot")
    q = L.passage_q("reading", 3, "Read the passage. Tap the answers.", pb,
                    [("What did Tom get?", ["a cat and a dog", "a cat and a cot", "a dog and a mat"], "a cat and a dog", "The passage says Tom got a cat and a dog."),
                     ("Where did the cat sit?", ["on a mat", "on a cot", "in a tin"], "on a mat", "The passage says the cat sat on a mat."),
                     ("What can the dog do?", ["dig", "nap", "sit"], "dig", "The passage says the dog can dig."),
                     ("Where can Tom nap?", ["on a cot", "on a mat", "in a pit"], "on a cot", "The passage says Tom can nap on a cot.")],
                    "Read each sentence slowly and find the answer.", skill("reading.sentence", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the passage", "Read, then answer.")
    w = []
    write_letters(L, 5, "gock", tb["formation"]); w.append(L.exercises[-1]["exercise_id"])
    write_words(L, 3, ["dog", "cat", "kid"], bl); w.append(L.exercises[-1]["exercise_id"])
    write_sentence(L, 4, "Tom got a dog.", tb["the"]); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Write on paper.")
    a = []
    ex_listen_letter(L, "assessment", 1, "g", "/ɡ/", ["c", "o"], tb["g"], k=2); a.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "assessment", 2, "cot", ["cot", "cat", "cod"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "initial", "/d/", ["dog", "got", "cot"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 3, "pig", bl); a.append(L.exercises[-1]["exercise_id"])
    cloze(L, "assessment", [2, 3], "The ___ sat on a mat.", ["cat", "cot", "cap"], "cat", "A cat can sit on a mat. A cot or a cap cannot sit.", bl, k=1); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Try to get at least 4 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You know g, o, c, k, and the tricky words I and the. You wrote a sentence. Next: e, u, r, h.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on c/k choice: replay the new-code blocks for c and k and show words side by side (cat, can / kid, kit). Wrong on blending: repeat the worked example."
    L.d["x_known_gaps"] = ["Which letter (c or k) spells /k/ in a word is not taught as a rule yet; dictation accepts only the standard spelling. Proposal: teach 'c before a/o/u, k before i/e' in a later lesson.",
                           "Audio and images MISSING.", "Accent: o may be [ɔ] in dog (accepted variant)."]
    return L


# ------------------------------------------------------------------ L01-04
def l01_04():
    L = Lesson("L01-04", S, 8, "More sounds: e, u, r, h",
               ["Learn the sound each new letter makes (/ɛ/, /ʌ/, /r/, /h/): hear it, say it, and link it to a keyword word.",
                "Choose the letter that makes a sound you hear (e, u, r, h).",
                "Read and spell CVC words with the letters taught so far.",
                "Read the tricky word 'to' and a four-sentence passage.",
                "Write a short dictated sentence.",
                "Form the letters e, u, r and h."],
               ["L01-03"], "Codes s a t p i n m d g o c k; tricky words a, I, the; sentence dictation.",
               "Codes: e->/ɛ/, u->/ʌ/, r->/r/, h->/h/. Tricky word: to.",
               "L01-03: g o c k; tricky words I, the; c and k.")
    L.block("intro", "What you will learn", "Today: e, u, r, h, and the tricky word 'to'. You will read about Ted and his hen.", "intro")
    p3 = LESSONS["L01-03"]
    L.sc("review", 1, "Listen. Tap the word you hear.", "Which word do you hear?", place(["the", "tap", "tin"], "the", 1), "the",
         "'the' is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=p3.tb["the"], rem_note="Review of L01-03", audio=a_word("the", L.lid), listen=True)
    ex_phon(L, "review", 2, "initial", ph("g"), ["dog", "got", "cot"], p3.tb["blend"], k=2)
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    for gr, p in [("e", "/ɛ/"), ("u", "/ʌ/"), ("r", "/r/"), ("h", "/h/")]:
        teach_block(L, gr, p)
    formation_block(L, "eurh")
    tricky_block(L, ["to"])
    blend_audio(L, ["pen", "hen", "sun", "run", "hat", "red"])
    worked_blend(L, [("hen", ["h", "e", "n"]), ("run", ["r", "u", "n"]), ("red", ["r", "e", "d"]), ("hut", ["h", "u", "t"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    for i, (gr, p, dis) in enumerate([("e", "/ɛ/", ["i", "a"]), ("u", "/ʌ/", ["o", "a"]), ("r", "/r/", ["n", "h"]), ("h", "/h/", ["r", "p"])]):
        ex_listen_letter(L, "guided", 1, gr, p, dis, tb[gr], k=i + 2); g.append(L.exercises[-1]["exercise_id"])
    ex_match_keywords(L, "guided", 1, [("e", "pen"), ("u", "sun"), ("r", "run"), ("h", "hat")], tb["e"]); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "hen", ["h", "e", "n"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "run", ["r", "u", "n"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_sentence_build(L, "guided", 4, "Ted ran to the hen.", tb["to"]); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these with help. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 2, "initial", ph("h"), ["hat", "cat", "rat"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "final", ph("n"), ["sun", "mud", "cup"], bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "rhyme", "pen", ["ten", "pin", "pan"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "medial", ph("u"), ["sun", "sat", "cup", "dog"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 3], "A ___ can run.", ["hen", "hum", "hut"], "hen", "A hen can run. A hum or a hut cannot run.", bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 3], "A pup can ___.", ["run", "rug", "red"], "run", "A pup can run. 'A pup can rug' does not make sense.", bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 2, "rug", ["rug", "run", "rag"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "hen", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "independent", 4, "Ted ran to the hen.", 1, tb["to"]); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("Ted and the hen", "Ted got a pet hen. The hen can run. Ted ran to the hen. Ted and the hen sat on a rug.",
                   "Natural and coherent: a short story with a beginning, action and ending. Needs human judgement.",
                   "Ted holding a hen, then both sitting on a rug")
    q = L.passage_q("reading", 3, "Read the passage. Tap the answers.", pb,
                    [("What did Ted get?", ["a pet hen", "a pet dog", "a red hat"], "a pet hen", "The passage says Ted got a pet hen."),
                     ("What can the hen do?", ["run", "dig", "hum"], "run", "The passage says the hen can run."),
                     ("Who ran to the hen?", ["Ted", "Tom", "Tim"], "Ted", "The passage says Ted ran to the hen."),
                     ("Where did Ted and the hen sit?", ["on a rug", "on a mat", "in a tin"], "on a rug", "The passage says they sat on a rug.")],
                    "Read each sentence slowly and find the answer.", skill("reading.sentence", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the passage", "Read, then answer.")
    w = []
    write_letters(L, 5, "eurh", tb["formation"]); w.append(L.exercises[-1]["exercise_id"])
    write_words(L, 3, ["hen", "run", "hug"], bl); w.append(L.exercises[-1]["exercise_id"])
    write_sentence(L, 4, "Ted ran to the hen.", tb["to"]); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Write on paper.")
    a = []
    ex_listen_letter(L, "assessment", 1, "h", "/h/", ["r", "n"], tb["h"], k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "assessment", 2, "pen", ["pen", "pin", "pan"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "initial", ph("r"), ["rug", "hug", "mug"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 3, "sun", bl); a.append(L.exercises[-1]["exercise_id"])
    cloze(L, "assessment", [2, 3], "A hen can ___.", ["run", "rug", "red"], "run", "A hen can run. 'A hen can rug' does not make sense.", bl, k=1); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Try to get at least 4 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You know e, u, r, h and the tricky word 'to'. Next: b, f, l, j and the tricky words 'no' and 'go'.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on vowel items (e, u): replay the new-code blocks and contrast with i/a/o using word pairs (pin/pen, pan/pun). Wrong on 'to': repeat the tricky-word block."
    L.d["x_known_gaps"] = ["Audio and images MISSING."]
    return L


# ------------------------------------------------------------------ L01-05
def l01_05():
    L = Lesson("L01-05", S, 9, "More sounds: b, f, l, j",
               ["Learn the sound each new letter makes (/b/, /f/, /l/, /dʒ/): hear it, say it, and link it to a keyword word.",
                "Choose the letter that makes a sound you hear (b, f, l, j).",
                "Read and spell CVC words with the letters taught so far.",
                "Read the tricky words 'no' and 'go' and know what a comma is for.",
                "Read a five-sentence passage and write a dictated sentence.",
                "Form the letters b, f, l and j."],
               ["L01-04"], "Codes through e u r h; tricky words a, I, the, to; sentence dictation.",
               "Codes: b->/b/, f->/f/, l->/l/, j->/dʒ/. Tricky words: no, go. Punctuation: comma (reading).",
               "L01-04: e u r h; the tricky word 'to'.")
    L.block("intro", "What you will learn", "Today: b, f, l, j, the tricky words 'no' and 'go', and the comma.", "intro")
    p4 = LESSONS["L01-04"]
    L.sc("review", 1, "Listen. Tap the letter that makes this sound.", "Which letter makes this sound?", place(["u", "o", "a"], "u", 2), "u",
         "The letter u makes the sound /ʌ/ as in 'sun'.", skill("phonics.gpc"), text=[], remed=p4.tb["u"], rem_note="Review of L01-04", audio=a_phoneme("u", "/ʌ/", L.lid), listen=True)
    L.gr(["u", "o", "a"])
    ex_phon(L, "review", 2, "rhyme", "pen", ["ten", "pin", "pan"], p4.tb["blend"], k=0)
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    for gr, p in [("b", "/b/"), ("f", "/f/"), ("l", "/l/"), ("j", "/dʒ/")]:
        teach_block(L, gr, p)
    formation_block(L, "bflj")
    tricky_block(L, ["no", "go"])
    comma = L.block("explanation", "The comma", "A comma (,) is a small mark. It shows a short pause. We use commas between things in a list, and after a word like 'yes' or 'no'.",
                    "teach", examples=["a bun, a jug, and a bag"], meta={"x_punctuation": ","})
    blend_audio(L, ["bat", "fan", "lap", "jam", "big", "jug"])
    worked_blend(L, [("big", ["b", "i", "g"]), ("fun", ["f", "u", "n"]), ("lap", ["l", "a", "p"]), ("jet", ["j", "e", "t"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    for i, (gr, p, dis) in enumerate([("b", "/b/", ["d", "p"]), ("f", "/f/", ["t", "h"]), ("l", "/l/", ["i", "r"]), ("j", "/dʒ/", ["g", "c"])]):
        ex_listen_letter(L, "guided", 1, gr, p, dis, tb[gr], k=i); g.append(L.exercises[-1]["exercise_id"])
    ex_match_keywords(L, "guided", 1, [("b", "bat"), ("f", "fan"), ("l", "lap"), ("j", "jam")], tb["b"]); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "big", ["b", "i", "g"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "jet", ["j", "e", "t"], bl); g.append(L.exercises[-1]["exercise_id"])
    L.sc("guided", 3, "Tap one answer.", "Which mark is a comma?", place([".", ",", "?"], ",", 1), ",", "A comma is a small mark with a tail: ,",
         skill("print.word_sentence"), text=[], remed=comma, rem_note="Comma"); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these with help. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 2, "initial", ph("b"), ["big", "dig", "pig"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "rhyme", "jam", ["ham", "jug", "jet"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "initial", ph("b"), ["bat", "cab", "bug", "cub"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 3], "Jim and Jen go to the ___.", ["bus", "bud", "bun"], "bus", "You can go to the bus. You cannot go to a bud or a bun.", bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 2, "jug", ["jug", "jig", "jog"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    for w_, k_ in [("no", 1), ("go", 2)]:
        L.sc("independent", 3, "Listen. Tap the word you hear.", "Which word do you hear?", place([w_, "on", "got"] if w_ == "go" else [w_, "on", "not"], w_, k_), w_,
             f"'{w_}' is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=tb[w_], rem_note=f"Tricky word '{w_}'", audio=a_word(w_, L.lid), listen=True); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "bat", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "independent", 4, "Jim got the jam.", 1, tb["no"]); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("A bug on the jam", "Jen and Jim go to a log. Jim got a big bag. Jen got a bun, a jug, and the jam. Jen and Jim sat on the log. A bug sat on the jam!",
                   "Natural and coherent: a small picnic with a funny ending. Needs human judgement.",
                   "Jen and Jim on a log with a bag, a bun, a jug and jam; a bug on the jam")
    q = L.passage_q("reading", 4, "Read the passage. Tap the answers.", pb,
                    [("Who got a big bag?", ["Jim", "Jen", "Ben"], "Jim", "The passage says Jim got a big bag."),
                     ("What did Jen get?", ["a bun, a jug, and the jam", "a bun and a bag", "a jug and a bug"], "a bun, a jug, and the jam", "The passage says Jen got a bun, a jug, and the jam."),
                     ("Where did Jen and Jim sit?", ["on the log", "on a bag", "in a jug"], "on the log", "The passage says Jen and Jim sat on the log."),
                     ("What sat on the jam?", ["a bug", "a bun", "a jug"], "a bug", "The last sentence says a bug sat on the jam.")],
                    "Read each sentence slowly and find the answer.", skill("reading.sentence", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the passage", "Read, then answer.")
    w = []
    write_letters(L, 5, "bflj", tb["formation"]); w.append(L.exercises[-1]["exercise_id"])
    write_words(L, 3, ["bag", "fan", "jug"], bl); w.append(L.exercises[-1]["exercise_id"])
    write_sentence(L, 4, "Jim got the jam.", tb["no"]); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Write on paper.")
    a = []
    ex_listen_letter(L, "assessment", 1, "f", "/f/", ["l", "b"], tb["f"], k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "assessment", 2, "bin", ["bin", "big", "bit"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "initial", ph("l"), ["lap", "jam", "bat"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 3, "jet", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "rhyme", "big", ["jig", "bag", "bug"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Try to get at least 4 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You know b, f, l, j, the tricky words no and go, and the comma. Next: v, w, y, z, x.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on b vs d or b vs p: replay the new-code block for b and the formation block; practise with letter tiles. Wrong on tricky words: repeat the tricky-word block."
    L.d["x_known_gaps"] = ["Audio and images MISSING."]
    return L


# ------------------------------------------------------------------ L01-06
def l01_06():
    L = Lesson("L01-06", S, 10, "More sounds: v, w, y, z, x",
               ["Learn the sound each new letter makes (/v/, /w/, /j/, /z/, /ks/): hear it, say it, and link it to a keyword word.",
                "Choose the letter that makes a sound you hear (v, w, y, z, x).",
                "Read and spell CVC words with all the single letters taught so far.",
                "Read the tricky words he, we, me, be and a six-sentence passage.",
                "Write a short dictated sentence.",
                "Form the letters v, w, y, z and x."],
               ["L01-05"], "Codes through b f l j; tricky words a, I, the, to, no, go; comma; sentence dictation.",
               "Codes: v->/v/, w->/w/, y->/j/ (word start), z->/z/, x->/ks/ (word end). Tricky words: he, we, me, be.",
               "L01-05: b f l j; tricky words no, go; the comma.")
    L.block("intro", "What you will learn", "Today: v, w, y, z, x and four tricky words: he, we, me, be. You will read about Wes and his pet fox.", "intro")
    p5 = LESSONS["L01-05"]
    L.sc("review", 1, "Listen. Tap the letter that makes this sound.", "Which letter makes this sound?", place(["l", "i", "r"], "l", 1), "l",
         "The letter l makes the sound /l/ as in 'lap'.", skill("phonics.gpc"), text=[], remed=p5.tb["l"], rem_note="Review of L01-05", audio=a_phoneme("l", "/l/", L.lid), listen=True)
    L.gr(["l", "i", "r"])
    L.sc("review", 3, "Listen. Tap the word you hear.", "Which word do you hear?", place(["go", "on", "got"], "go", 0), "go",
         "'go' is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=p5.tb["go"], rem_note="Review of L01-05", audio=a_word("go", L.lid), listen=True)
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    for gr, p in [("v", "/v/"), ("w", "/w/"), ("y", "/j/"), ("z", "/z/"), ("x", "/ks/")]:
        teach_block(L, gr, p)
    formation_block(L, "vwyzx")
    tricky_block(L, ["he", "we", "me", "be"])
    blend_audio(L, ["van", "wet", "yes", "zip", "six", "fox"])
    worked_blend(L, [("van", ["v", "a", "n"]), ("wet", ["w", "e", "t"]), ("yes", ["y", "e", "s"]), ("six", ["s", "i", "x"]), ("fox", ["f", "o", "x"])])
    tb, bl = L.tb, L.tb["blend"]
    g = []
    for i, (gr, p, dis) in enumerate([("v", "/v/", ["f", "b"]), ("w", "/w/", ["v", "m"]), ("y", "/j/", ["j", "w"]), ("z", "/z/", ["s", "x"]), ("x", "/ks/", ["z", "k"])]):
        ex_listen_letter(L, "guided", 1, gr, p, dis, tb[gr], k=i + 1); g.append(L.exercises[-1]["exercise_id"])
    ex_match_keywords(L, "guided", 1, [("v", "van"), ("w", "web"), ("y", "yes"), ("z", "zip"), ("x", "six")], tb["v"]); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "van", ["v", "a", "n"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 3, "fox", ["f", "o", "x"], bl); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these with help. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 2, "initial", ph("w"), ["web", "bed", "net"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "final", ph("x"), ["fox", "fog", "fin"], bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "rhyme", "six", ["mix", "sit", "sip"], bl, k=2); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 2, "end_letter", "x", ["box", "fix", "wag", "van"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [2, 3], "Wes sat in the ___.", ["van", "web", "wax"], "van", "You can sit in a van. You cannot sit in a web or in wax.", bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "independent", 2, "zip", ["zip", "zap", "sip"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    for w_, k_, others in [("we", 0, ["web", "wet"]), ("me", 1, ["men", "mix"])]:
        L.sc("independent", 3, "Listen. Tap the word you hear.", "Which word do you hear?", place([w_] + others, w_, k_), w_,
             f"'{w_}' is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=tb[w_], rem_note=f"Tricky word '{w_}'", audio=a_word(w_, L.lid), listen=True); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "box", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "independent", 4, "We can go.", 1, tb["we"]); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    pb = L.passage("Wes and the fox", "Wes got a pet fox. The fox ran to a box. The fox got in the box. Wes, Zed, and the fox sat in the van. Yes! We can go.",
                   "Natural and coherent for a picture-book tone: a boy, a fox, a box and a van; Needs human judgement (a pet fox is whimsical).",
                   "Wes with a fox, the fox in a box, then Wes, Zed and the fox in a van")
    q = L.passage_q("reading", 3, "Read the passage. Tap the answers.", pb,
                    [("What pet did Wes get?", ["a fox", "a hen", "a pig"], "a fox", "The passage says Wes got a pet fox."),
                     ("Where did the fox get in?", ["in the box", "in a tin", "in a pit"], "in the box", "The passage says the fox got in the box."),
                     ("Who sat in the van?", ["Wes, Zed, and the fox", "Wes and Dad", "Zed and Tom"], "Wes, Zed, and the fox", "The passage says Wes, Zed, and the fox sat in the van.")],
                    "Read each sentence slowly and find the answer.", skill("reading.sentence", "comprehension.literal"), remed=bl, rem_note="Blending")
    L.exblock("reading", [q], "Read the passage", "Read, then answer.")
    w = []
    write_letters(L, 5, "vwyzx", tb["formation"]); w.append(L.exercises[-1]["exercise_id"])
    write_words(L, 3, ["van", "wet", "fox"], bl); w.append(L.exercises[-1]["exercise_id"])
    write_sentence(L, 4, "We can go.", tb["we"]); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Write on paper.")
    a = []
    ex_listen_letter(L, "assessment", 1, "w", "/w/", ["v", "y"], tb["w"], k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_listen_word(L, "assessment", 2, "zap", ["zip", "zap", "sap"], bl, k=1); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "initial", ph("v"), ["van", "fan", "pan"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 3, "six", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 2, "rhyme", "fox", ["box", "fix", "fan"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned", "Five questions. Try to get at least 4 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You now know one sound for every letter of the alphabet except q. Next: the letter s can also say /z/.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "4 of 5", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on x: replay the new-code block for x (/k/ then /s/). Wrong on y: remind that y says /j/ at the start of a word here. Wrong on tricky words: repeat the tricky-word block."
    L.d["x_known_gaps"] = ["Letter q is deliberately not taught here ('qu' is a later digraph).", "Audio and images MISSING."]
    return L


# ------------------------------------------------------------------ L01-07
def l01_07():
    L = Lesson("L01-07", S, 11, "s can say /z/; reading sentences and a story (Stage 01 checkpoint)",
               ["Know that at the end of a word the letter s can say /z/ (is, his, has, as) and read these words.",
                "Read the tricky word 'was'.",
                "Read a ten-sentence story and answer questions about what happened, why, and in what order.",
                "Build and write sentences with a capital letter, spaces and an end mark.",
                "Show Stage 01 skills in a mixed checkpoint (CVC reading, spelling, tricky words)."],
               ["L01-06"], "All single-letter codes (one sound each); tricky words a, I, the, to, no, go, he, we, me, be; comma; sentence dictation.",
               "Code: s->/z/ (word end). Tricky word: was. Skills: sequencing a story; building sentences.",
               "L01-06: v w y z x; tricky words he/we/me/be; all of L01-01..06.")
    L.block("intro", "What you will learn", "Today you learn that the letter s can say /z/ at the end of some words, like is and has. Then you read a whole story about Tom and his dog Rex.", "intro")
    p6 = LESSONS["L01-06"]
    L.sc("review", 3, "Listen. Tap the word you hear.", "Which word do you hear?", place(["we", "web", "wet"], "we", 1), "we",
         "'we' is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=p6.tb["we"], rem_note="Review of L01-06", audio=a_word("we", L.lid), listen=True)
    ex_phon(L, "review", 2, "end_letter", "x", ["box", "fix", "wag", "van"], p6.tb["blend"], multi=True)
    L.exblock("review", [L.exercises[0]["exercise_id"], L.exercises[1]["exercise_id"]], "Warm-up", "Remember what you learned before.")
    teach_block(L, "s", "/z/")
    tricky_block(L, ["was"])
    blend_audio(L, ["is", "his", "has", "as", "bus", "yes"])
    worked_blend(L, [("is", ["i", "s"]), ("his", ["h", "i", "s"]), ("has", ["h", "a", "s"]), ("bus", ["b", "u", "s"])])
    tb, bl = L.tb, L.tb["blend"]
    sz = tb["s/z"]
    g = []
    L.ms("guided", 0, "Listen. Tap ALL the letters that can make this sound.", "Which letters can make this sound?", ["s", "z", "x", "c"], ["s", "z"],
         "Both s and z can make the sound /z/. You will see s in 'is' and z in 'zip'.", skill("phonics.gpc"), hint="Two letters make this sound.", text=[], remed=sz,
         rem_note="s says /z/", audio=a_phoneme("s", "/z/", L.lid))
    L.gr(["s", "z", "x", "c"]); g.append(L.exercises[-1]["exercise_id"])
    L.sc("guided", 0, "Listen. Tap the word you hear.", "Which word do you hear?", place(["is", "it", "in"], "is", 0), "is",
         "You heard 'is': the letter s says /z/ at the end.", skill("decoding.word_reading"), remed=sz, rem_note="s says /z/", audio=a_word("is", L.lid), listen=True); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 0, "his", ["h", "i", "s"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_build(L, "guided", 0, "has", ["h", "a", "s"], bl); g.append(L.exercises[-1]["exercise_id"])
    ex_sentence_build(L, "guided", 3, "Tom has a dog.", tb["was"]); g.append(L.exercises[-1]["exercise_id"])
    L.exblock("guided", g, "Guided practice", "Try these with help. Listen, look and say the sounds.")
    i = []
    ex_phon(L, "independent", 0, "final", ph("s", 1), ["is", "has", "his", "bus", "yes", "us"], bl, multi=True); i.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "independent", 0, "rhyme", "his", ["is", "him", "hit"], bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [0, 2], "The pig is ___.", ["big", "bug", "bag"], "big", "A pig can be big. A pig is not a bug or a bag.", bl, k=0); i.append(L.exercises[-1]["exercise_id"])
    cloze(L, "independent", [0, 2], "Rex is a ___.", ["dog", "dig", "dug"], "dog", "Rex is a dog. 'a dig' and 'a dug' do not make sense here.", bl, k=1); i.append(L.exercises[-1]["exercise_id"])
    L.sc("independent", 1, "Listen. Tap the word you hear.", "Which word do you hear?", place(["was", "wax", "wag"], "was", 2), "was",
         "'was' is a tricky word: learn it by heart.", skill("decoding.tricky_words"), remed=tb["was"], rem_note="Tricky word 'was'", audio=a_word("was", L.lid), listen=True); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "independent", 3, "his", bl); i.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "independent", 3, "Rex has a bed.", 1, tb["was"]); i.append(L.exercises[-1]["exercise_id"])
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    story = ("Tom has a pet dog. The dog is Rex. Rex can dig in the mud. Rex dug and dug. The mud is on Rex. Tom is mad. "
             "No, no, no! Tom got Rex in the tub. Rex is wet. Tom is not mad. Tom and Rex sat on the rug.")
    pb = L.passage("Rex and the mud", story,
                   "Natural and coherent: a clear problem (mud), a reaction, a solution (the tub) and a calm ending. Eleven sentences; needs human judgement.",
                   "Tom and his dog Rex: Rex in the mud, Tom upset, Rex in a tub, then both on a rug")
    q = L.passage_q("reading", 2, "Read the story. Tap the answers.", pb,
                    [("What is the dog's name?", ["Rex", "Tom", "Ted"], "Rex", "The story says the dog is Rex."),
                     ("What did Rex do in the mud?", ["dug and dug", "sat and sat", "ran to the hen"], "dug and dug", "The story says Rex dug and dug."),
                     ("Why is Tom mad?", ["The mud is on Rex.", "Rex is wet.", "The rug is red."], "The mud is on Rex.", "The story says the mud is on Rex, and then Tom is mad."),
                     ("Where did Tom get Rex?", ["in the tub", "in the van", "in a pit"], "in the tub", "The story says Tom got Rex in the tub.")],
                    "Read each sentence slowly and find the answer.", skill("reading.fluency.accuracy", "comprehension.literal"), remed=bl, rem_note="Blending")
    seq = L.order("reading", 2, "Tap the sentences in the order they happened in the story.", "Put the story in order.",
                  ["Rex dug in the mud.", "Tom got Rex in the tub.", "Tom and Rex sat on the rug."],
                  "First Rex dug in the mud, then Tom got Rex in the tub, and last they sat on the rug.", skill("comprehension.sequencing"),
                  hint="Which happened first? Which happened last?", text=["Rex dug in the mud.", "Tom got Rex in the tub.", "Tom and Rex sat on the rug."], remed=bl, rem_note="Story order")
    L.exblock("reading", [q, seq], "Read the story", "Read, then answer.")
    w = []
    write_sentence(L, 3, "Tom has a dog.", tb["was"]); w.append(L.exercises[-1]["exercise_id"])
    L.written("writing", 3, "Do this on paper. Check with the list.",
              "Write ONE sentence about Rex using these words: Rex, has, a, bed. You can use them in any order that makes sense.", "RUB-S01-OWN",
              ["Rex has a bed."], ["Words in the wrong order", "Missing capital or end mark"],
              "Read the sentence aloud. Does it sound right? Then check the capital letter, spaces and end mark.",
              skill("writing.sentence"), text=["Rex has a bed."], remed=tb["was"]); w.append(L.exercises[-1]["exercise_id"])
    L.exblock("writing", w, "Write", "Write on paper.")
    a = []
    ex_listen_word(L, "assessment", 0, "vet", ["vet", "wet", "web"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_phon(L, "assessment", 0, "final", ph("s", 1), ["has", "bus", "yes"], bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 4, "fix", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_word(L, "assessment", 4, "pup", bl); a.append(L.exercises[-1]["exercise_id"])
    ex_dict_sent(L, "assessment", 3, "Tom was mad.", 2, tb["was"]); a.append(L.exercises[-1]["exercise_id"])
    cloze(L, "assessment", [2, 4], "Tom got Rex in the ___.", ["tub", "tap", "tip"], "tub", "A dog can get in a tub. 'Tom got Rex in the tap' does not make sense here.", bl, k=0); a.append(L.exercises[-1]["exercise_id"])
    L.exblock("assessment", a, "Check what you learned: Stage 01 checkpoint", "Six questions. Try to get at least 5 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You can read and spell CVC words with all single-letter codes, read tricky words, read a story and write sentences. Next, Stage 02: two letters that make one sound (sh, ch, ck, ff, ll, ss, zz).", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "5 of 6", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Wrong on /z/ words: replay the new-code block; contrast is/his/has with us/bus/yes. Wrong on spelling: go back to the L01-xx lesson where the code was taught (see x_remediation per exercise)."
    L.d["x_known_gaps"] = ["Stage 01 exit criteria are only partly covered: no whole-stage assessment across L01-01..L01-07 beyond this checkpoint; word-reading fluency (speed) is not assessed.",
                           "Audio and images MISSING."]
    return L


def build():
    build_rubrics()
    return [l01_01(), l01_02(), l01_03(), l01_04(), l01_05(), l01_06(), l01_07()]
