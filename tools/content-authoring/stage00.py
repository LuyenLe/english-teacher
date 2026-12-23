"""Stage 00 - Print awareness and alphabet foundations. DRAFT pilot lessons L00-01..L00-04.

Learner-read text in Stage 00 is *print exposure* (the learner looks at print; they are
not asked to decode it), so exercises here carry no decodability scope (text=[]).
"""
from lib import *
from letters import FORMATION

S = "S00"


def build_rubrics():
    add_rubric("RUB-S00-DIRECTION", S, "Showing reading direction on paper (adult observes or learner self-checks)",
               [("start", "Starts at the left end of the line", ["Starts at the right or in the middle", "Starts at the left"]),
                ("direction", "Moves left to right along the line", ["Moves right to left or jumps about", "Moves left to right"]),
                ("sweep", "At the end of a line goes to the left start of the NEXT line, not back up", ["Goes back up or to the right", "Goes to the start of the next line"])],
               ["Starts in the middle of the line", "Moves right to left", "Returns to the start of the same line instead of the next"],
               "Model it with your own finger on a printed line, then do it hand-over-hand once. Use a coloured dot at the left end of each line.",
               "Great tracking: you started on the left and moved to the right.",
               "Look for the green dot on the left. Start there and move to the right.",
               "3 of 3 on two lines")
    add_rubric("RUB-S00-PREWRITE", S, "Pre-writing strokes on paper",
               [("vertical", "Vertical line drawn from top to bottom", ["Not attempted or no clear line", "Recognisable line", "Straight, top to bottom"]),
                ("horizontal", "Horizontal line drawn from left to right", ["Not attempted or no clear line", "Recognisable line", "Straight, left to right"]),
                ("circle", "Circle drawn anticlockwise and closed", ["Not attempted", "Round shape, not closed or other direction", "Closed, anticlockwise"]),
                ("slant", "Slanted line drawn top to bottom", ["Not attempted", "Recognisable slant", "Controlled slant"])],
               ["Lines drawn bottom to top", "Circle left open", "Pencil pressed so hard the paper tears (grip/posture)"],
               "Show the stroke with the pencil, say the direction aloud, then trace over a dotted model; repeat before moving on.",
               "Your strokes are ready for writing letters.",
               "Try the stroke again, starting at the dot and following the arrow.",
               "6 of 8 with no 0 scores")
    add_rubric("RUB-S00-LETTER-COPY", S, "Copying lower-case letters from a formation model",
               [("shape", "Letter shape is recognisable", ["Not recognisable", "Recognisable with errors", "Clear shape"]),
                ("stroke", "Starts at the right point and follows the stroke direction in the cue", ["Different start/direction", "Partly follows cue", "Follows cue"]),
                ("size", "Letter sits on the line; tall and short parts are different heights", ["Floats or crosses the line", "Mostly on the line", "On the line, sensible heights"]),
                ("orient", "Not reversed or rotated (b/d, p/q)", ["Reversed or rotated", "Correct"])],
               ["b and d reversed", "Circle letters started at the bottom", "Letters floating above the line"],
               "Say the cue while the learner traces. Colour the start dot green. Have the learner trace three times, then copy once from memory.",
               "Your letters have the right shape and start in the right place.",
               "Look at the start dot. Trace the letter again and say the cue as you go.",
               "7 of 9 per letter group (PROPOSAL)")


def l00_01():
    L = Lesson("L00-01", S, 1, "Print: pictures, words, and where to start",
               ["Tell print (letters and words) apart from a picture.",
                "Show where to start reading a line and which way to move: left to right.",
                "Show the return sweep: at the end of a line, go to the left start of the next line.",
                "Find the first and the last word of a line by their position."],
               [], "None. The learner can look at a screen and tap or click.",
               "Print carries a message. Reading goes left to right, then to the next line down. Words are the separate pieces on a line.",
               "None (first lesson).")
    b0 = L.block("intro", "What you will learn", "Print is the writing on a page or screen. Today you will learn where to start reading and which way to go.", "intro")
    b1 = L.block("explanation", "Print and pictures",
                 "A picture shows something. Print is writing: letters that make words. Words are separated by spaces. You do not need to read the words today. You only need to look at WHERE they are.",
                 "teach", examples=["picture of a dog -> a picture", "dog -> print (a word)"],
                 assets=[a_ill("L00-01", 2, "A simple line picture of a dog, no text")])
    b2 = L.block("image", "Which way do we go?",
                 "Look at the arrows. Start at the green dot on the left. Follow the arrow to the right. At the end of the line, go down to the left start of the next line.",
                 "teach", assets=[a_ill("L00-01", 1, "Two printed lines with a green start dot at the left end of each line and arrows showing left-to-right, then down-and-back to the left of the next line. The print itself is exposure text only.")])
    b3 = L.block("audio", "Listen and watch", "A reader points to each word while reading: 'The dog sat on a log.' Watch where the finger starts and where it moves.",
                 "worked_example", assets=[a_sent("L00-01", 1, "The dog sat on a log.")])
    b4 = L.block("example", "Worked example: reading the lines",
                 "Step 1: put your finger on the green dot at the left of the top line. Step 2: move to the right, one word at a time. Step 3: at the end of the line, move your finger to the left start of the next line. Step 4: keep going to the right.",
                 "worked_example", examples=["The dog sat", "on a log."])
    ex = []
    ex.append(L.sc("guided", 0, "Tap one answer.", "Which one is print?", ["a picture of a dog", "the word dog"], "the word dog",
                   "Print is made of letters. The word dog is print. A picture is not print.", skill("print.concepts"),
                   hint="Print is writing with letters.", text=[], remed=b1, rem_note="Print vs picture",
                   assets=["IMG-ILL-L00-01-02"]))
    ex.append(L.sc("guided", 1, "Tap one answer.", "Where do you start reading a line?", ["At the left", "At the right", "In the middle"], "At the left",
                   "You start at the left end of the line and move to the right.", skill("print.concepts"), text=[], remed=b2))
    ex.append(L.order("guided", 1, "Tap the words in the order you read them. You do not have to read the words; use their places.",
                      "Tap the words in reading order.", ["The", "dog", "sat."], "You read from left to right: the left word first.",
                      skill("print.concepts"), text=[], remed=b2, scramble=False, layout=[["The", "dog", "sat."]]))
    ex.append(L.sc("guided", 3, "Tap one answer.", "Look at the line: The dog sat. Which word do you read first?", ["The", "dog", "sat."], "The",
                   "The first word is the one on the left.", skill("print.concepts"), text=[], remed=b4))
    ex.append(L.order("independent", [1, 2], "Tap the words in the order you read them.",
                      "Tap the words in reading order.", ["A", "cat", "ran", "to", "the", "box."],
                      "Read the top line from left to right, then go to the left of the next line.",
                      skill("print.concepts"), text=[], remed=b4, scramble=False,
                      layout=[["A", "cat", "ran"], ["to", "the", "box."]]))
    ex.append(L.sc("independent", 2, "Tap one answer.", "You reached the end of the first line. Where do you go next?",
                   ["To the left start of the next line", "Back to the top of the first line", "To the right of the next line"],
                   "To the left start of the next line", "After the end of a line you sweep back to the left of the next line.",
                   skill("print.concepts"), text=[], remed=b2))
    ex.append(L.sc("independent", 3, "Tap one answer.", "Look at the line: The dog sat on a log. Which word do you read last?", ["The", "a", "log."], "log.",
                   "The last word is on the right end of the line.", skill("print.concepts"), text=[], remed=b4))
    ex.append(L.written("writing", [1, 2], "Do this on paper. A helper or you can check with the list.",
                        "On a printed page, draw a line under each printed line. Start on the left, go to the right, then start the next line on the left.",
                        "RUB-S00-DIRECTION",
                        ["A line under line 1 drawn left to right, then a new line under line 2 drawn left to right"],
                        ["Starting at the right", "Going back to the start of the same line"],
                        "Put a green dot at the left of each line and ask the learner to start there.",
                        skill("print.concepts", "writing.prewriting"), remed=b2))
    L.exblock("guided", ex[:4], "Guided practice", "Try these with help. Read the hint if you are unsure.")
    L.exblock("independent", ex[4:7], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[7:], "Show it with a pencil", "Show the reading path on paper.")
    a = []
    a.append(L.sc("assessment", 0, "Tap one answer.", "Which one is print?", ["a picture of a cat", "the word cat"], "the word cat",
                  "Print is made of letters. A picture is not print.", skill("print.concepts"), text=[], remed=b1, assets=[a_ill("L00-01", 3, "A simple line picture of a cat, no text")]))
    a.append(L.order("assessment", [1, 2], "Tap the words in the order you read them.", "Tap the words in reading order.",
                     ["A", "pig", "ran", "to", "a", "pen."], "Top line left to right, then the next line left to right.", skill("print.concepts"),
                     text=[], remed=b4, scramble=False, layout=[["A", "pig", "ran"], ["to", "a", "pen."]]))
    a.append(L.sc("assessment", 2, "Tap one answer.", "You finished the last word on a line. What do you do?",
                  ["Go to the left start of the next line", "Stop reading", "Go back to the first line"],
                  "Go to the left start of the next line", "You sweep back to the left of the next line.", skill("print.concepts"), text=[], remed=b2))
    a.append(L.sc("assessment", 3, "Tap one answer.", "Look at the line: My cat is big. Which word do you read first?", ["My", "cat", "big."], "My",
                  "The word on the far left is read first.", skill("print.concepts"), text=[], remed=b4))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Try to get at least 3 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step",
            "Print is writing. We start at the left, move to the right, and go to the start of the next line. Next: letters, words and sentences.",
            "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: repeat the 'Which way do we go?' image block with a physical finger-tracking activity, then retry."
    L.d["x_known_gaps"] = ["Needs 3 illustrations (IMG-ILL-L00-01-01..03).", "Instructions must be narrated or localised for non-readers (UI language is an open decision B6)."]
    return L


def l00_02():
    L = Lesson("L00-02", S, 2, "Letters, words and sentences",
               ["Tell one letter from a word.", "Tell a word from a sentence.",
                "Name the marks that end a sentence: period (.), question mark (?), exclamation mark (!).",
                "Count the words in a short sentence by their spaces.",
                "Draw the pre-writing strokes: vertical line, horizontal line, circle, slanted line."],
               ["L00-01"], "Print vs picture; reading direction; return sweep; first/last word on a line.",
               "A letter is one symbol. A word is letters together with a space on each side. A sentence is words that say a complete idea, starts with a capital letter and ends with . ? or !.",
               "L00-01: direction, return sweep, first and last word.")
    b0 = L.block("intro", "What you will learn", "Today you will learn the parts of print: letters, words and sentences. You will also practise the strokes you need for writing.", "intro")
    b1 = L.block("explanation", "Letter, word, sentence",
                 "A letter is one shape, like m. A word is letters together with a space on each side, like mat. A sentence is words that say a whole idea. A sentence starts with a capital letter and ends with a mark.",
                 "teach", examples=["m = one letter", "mat = one word", "The mat is wet. = one sentence"])
    b2 = L.block("explanation", "Marks that end a sentence",
                 "A period (.) ends a sentence that tells something. A question mark (?) ends a question. An exclamation mark (!) ends a sentence with strong feeling.",
                 "teach", examples=["The dog ran.", "Can the dog run?", "The dog ran!"])
    b3 = L.block("example", "Worked example: counting words",
                 "Look at: The dog sat. Point to the first word and say one. Move to the next space and say two. Move to the next space and say three. There are three words.",
                 "worked_example", examples=["The (1) dog (2) sat. (3)"])
    b4 = L.block("image", "Pre-writing strokes", "Four strokes: a line down, a line across, a circle (go round to the left and down), and a slanted line down.",
                 "teach", assets=[a_ill("L00-02", 1, "Four stroke models with start dots and arrows: vertical line down, horizontal line to the right, anticlockwise circle, slanted line down.")])
    ex = []
    ex.append(L.sc("review", 1, "Tap one answer.", "Where do you start reading a line?", ["At the left", "At the right", "In the middle"], "At the left",
                   "You start at the left end of the line.", skill("print.concepts"), text=[], remed=b1, rem_note="Review of L00-01"))
    ex.append(L.sc("guided", 0, "Tap one answer.", "Which one is ONE letter?", ["m", "mat", "The mat"], "m", "A letter is a single symbol.",
                   skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.sc("guided", 0, "Tap one answer.", "Which one is ONE word?", ["s", "sat", "sat on"], "sat",
                   "A word is letters together with a space on each side. Sat is one word.", skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.sc("guided", 1, "Tap one answer.", "Which one is a sentence?", ["dog", "The dog ran.", "ran"], "The dog ran.",
                   "A sentence says a whole idea, starts with a capital letter and ends with a mark.", skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.ms("guided", 2, "Tap ALL the right answers.", "Which marks can end a sentence?", [".", "?", "!", ",", "m"], [".", "?", "!"],
                   "A period, a question mark and an exclamation mark end sentences. A comma and a letter do not.", skill("print.word_sentence"), text=[], remed=b2))
    ex.append(L.sc("guided", 3, "Tap one answer.", "How many words are in: The dog sat.", ["2", "3", "4"], "3", "The, dog, sat: three words.",
                   skill("print.word_sentence"), text=[], remed=b3))
    ex.append(L.sc("independent", 3, "Tap one answer.", "How many words are in: A big dog ran.", ["3", "4", "5"], "4", "A, big, dog, ran: four words.",
                   skill("print.word_sentence"), text=[], remed=b3))
    ex.append(L.sc("independent", 1, "Tap one answer.", "Which sentence starts with a capital letter?", ["the cat sat.", "The cat sat."], "The cat sat.",
                   "A sentence starts with a capital letter.", skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.match("independent", [0, 1], "Match each one to its name.", "Match.", [("m", "a letter"), ("mat", "a word"), ("The mat sat.", "a sentence")],
                      "One shape is a letter. Letters with spaces around are a word. Words that say an idea are a sentence.",
                      skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.sc("independent", 2, "Tap one answer.", "Look at: Can it run  Which mark goes at the end?", [".", "?", "!"], "?",
                   "A question ends with a question mark.", skill("print.word_sentence"), text=[], remed=b2))
    ex.append(L.written("writing", 4, "Do this on paper. Check with the list.",
                        "Draw each stroke five times on a lined page: a line down, a line across, a circle, a slanted line.",
                        "RUB-S00-PREWRITE",
                        ["Five clear lines down, five lines across, five closed circles, five slants"],
                        ["Drawing lines upward", "Circles not closed"], "Show each stroke with the pencil first; then trace dotted models.",
                        skill("writing.prewriting"), remed=b4))
    L.exblock("review", ex[:1], "Warm-up", "Remember what you learned before.")
    L.exblock("guided", ex[1:6], "Guided practice", "Try these with help. Read the hint if you are unsure.")
    L.exblock("independent", ex[6:10], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[10:], "Pre-writing", "Practise the strokes on paper.")
    a = []
    a.append(L.sc("assessment", 0, "Tap one answer.", "Which one is ONE letter?", ["t", "tap", "The tap"], "t", "A letter is a single symbol.", skill("print.word_sentence"), text=[], remed=b1))
    a.append(L.sc("assessment", 3, "Tap one answer.", "How many words are in: My dog can run.", ["3", "4", "5"], "4", "My, dog, can, run: four words.", skill("print.word_sentence"), text=[], remed=b3))
    a.append(L.sc("assessment", 1, "Tap one answer.", "Which one is a sentence?", ["cat", "A cat sat.", "sat"], "A cat sat.", "A sentence starts with a capital and ends with a mark.", skill("print.word_sentence"), text=[], remed=b1))
    a.append(L.sc("assessment", 2, "Tap one answer.", "Look at: Can it hop  Which mark goes at the end?", [".", "?", "!"], "?", "A question ends with a question mark.", skill("print.word_sentence"), text=[], remed=b2))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Try to get at least 3 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "A letter, a word and a sentence are different. Sentences start with a capital letter and end with . ? or !. Next: the names of the letters.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: redo the worked example of counting words with real sentences; use physical word cards."
    L.d["x_known_gaps"] = ["Pre-writing is on paper: the app cannot see it (short_written_response is not implemented under B1).", "1 illustration (IMG-ILL-L00-02-01)."]
    return L


CAP = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
NAMES_IPA = dict(A="/eɪ/", B="/biː/", C="/siː/", D="/diː/", E="/iː/", F="/ɛf/", G="/dʒiː/", H="/eɪtʃ/", I="/aɪ/", J="/dʒeɪ/",
                 K="/keɪ/", L="/ɛl/", M="/ɛm/", N="/ɛn/", O="/oʊ/", P="/piː/", Q="/kjuː/", R="/ɑr/", S="/ɛs/", T="/tiː/", U="/juː/",
                 V="/viː/", W="/ˈdʌbəljuː/", X="/ɛks/", Y="/waɪ/", Z="/ziː/")


def _letter_audio(L, letters):
    return [a_letter_name(x.lower(), L.lid) for x in letters]


def l00_03():
    L = Lesson("L00-03", S, 3, "Letter names and shapes: A to M",
               ["Say or choose the name of each letter from A to M when you hear it.",
                "Match the capital and lower-case form of each letter from A to M.",
                "Tell look-alike letters apart (b and d, and others).",
                "Copy the lower-case letters a, b, c and d with the right start and direction."],
               ["L00-02"], "Letters, words, sentences; pre-writing strokes (circle, vertical line).",
               "Names of letters A-M; capital and lower-case forms; alphabet order A-M; formation of a, b, c, d.",
               "L00-02: letter vs word vs sentence; strokes.")
    b0 = L.block("intro", "What you will learn", "Every letter has a name and two forms: a capital and a lower-case letter. Today: A to M.", "intro")
    names = " | ".join(f"{c}{c.lower()} {NAMES_IPA[c]}" for c in CAP[:13])
    b1 = L.block("explanation", "Letter names A to M", "Listen to each name. Look at both forms. The names are not the sounds the letters make in words: sounds come in Stage 01.",
                 "teach", examples=[names], assets=_letter_audio(L, CAP[:13]))
    b2 = L.block("example", "Worked example: b and d",
                 "b and d look alike. For b: draw the line first, then the bump on the right. For d: draw the round part first, then the line on the right. Say it while you write it.",
                 "worked_example", examples=["b: line, then bump", "d: circle, then line"])
    b3 = L.block("image", "How to write a, b, c, d", "Follow the numbered arrows. Cues: " + " / ".join(f"{x}: {FORMATION[x]}" for x in "abcd"), "teach",
                 assets=[a_form(x, L.lid) for x in "abcd"])
    ex = []
    ex.append(L.sc("review", 0, "Tap one answer.", "Which one is ONE word?", ["s", "sat", "sat on"], "sat",
                   "A word is letters together with a space on each side. Sat is one word.", skill("print.word_sentence"), text=[],
                   remed=LESSONS["L00-02"].d["blocks"][1]["block_id"], rem_note="Review of L00-02"))
    ex.append(L.sc("guided", 1, "Tap one answer.", "Find the lower-case letter for capital B.", ["b", "d", "p"], "b",
                   "Capital B and lower-case b have the same name. Look for the line first, then the bump on the right.", skill("alphabet.case_matching"), text=[], remed=b2))
    ex.append(L.match("guided", 1, "Match each capital letter to its lower-case letter.", "Match A to F.",
                      [(c, c.lower()) for c in "ABCDEF"], "Each capital letter has a lower-case partner with the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.match("guided", 1, "Match each capital letter to its lower-case letter.", "Match G to M.",
                      [(c, c.lower()) for c in "GHIJKLM"], "Each capital letter has a lower-case partner with the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.sc("guided", [0, 2], "Listen. Tap the letter you hear.", "Which letter is it?", ["b", "d", "p"], "d",
                   "The name of this letter is 'dee'. d starts with the round part, then the line on the right.", skill("alphabet.letter_names"), text=[], remed=b2,
                   audio="AUD-LN-d", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["g", "c", "j"], "g", "This is the letter g.",
                   skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-g", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["m", "n", "h"], "m", "This is the letter m: two humps.",
                   skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-m", listen=True))
    ex.append(L.fill("independent", 1, "Type one lower-case letter.", "Type the lower-case letter for H.", ["h"], "The lower-case partner of H is h.",
                     skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.fill("independent", 1, "Type one capital letter.", "Type the capital letter for e.", ["E"], "The capital partner of e is E.",
                     skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.order("independent", 0, "Put the letters in alphabet order.", "Put them in order.", ["A", "B", "C", "D"], "The alphabet goes A, B, C, D.",
                      skill("alphabet.order"), text=[], remed=b1))
    ex.append(L.sc("independent", 0, "Tap one answer.", "Which letter comes next? A B C _", ["D", "F", "E"], "D", "After C comes D.",
                   skill("alphabet.order"), text=[], remed=b1))
    ex.append(L.written("writing", 3, "Do this on paper. Check with the list.", "Copy each lower-case letter three times on the line: a, b, c, d. Say the cue as you write.",
                        "RUB-S00-LETTER-COPY", ["a a a   b b b   c c c   d d d (each following the cue)"],
                        ["b and d reversed", "a, c, d started at the bottom"], "Trace the model three times while saying the cue, then copy once from memory.",
                        skill("writing.letter_formation"), remed=b3, assets=[f"IMG-FORM-{x}" for x in "abcd"]))
    L.exblock("review", ex[:1], "Warm-up", "Remember what you learned before.")
    L.exblock("guided", ex[1:5], "Guided practice", "Try these with help. Read the hint if you are unsure.")
    L.exblock("independent", ex[5:11], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[11:], "Write the letters", "Copy the letters on paper.")
    a = []
    a.append(L.sc("assessment", 1, "Tap one answer.", "Find the lower-case letter for capital G.", ["g", "q", "c"], "g", "Capital G pairs with g.", skill("alphabet.case_matching"), text=[], remed=b1))
    a.append(L.sc("assessment", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["k", "h", "l"], "k", "This is the letter k.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-k", listen=True))
    a.append(L.match("assessment", 1, "Match each capital letter to its lower-case letter.", "Match.", [(c, c.lower()) for c in "JKLM"], "Capital and lower-case letters share a name.", skill("alphabet.case_matching"), text=[], remed=b1))
    a.append(L.fill("assessment", 1, "Type one lower-case letter.", "Type the lower-case letter for F.", ["f"], "The lower-case partner of F is f.", skill("alphabet.case_matching"), text=[], remed=b1))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Try to get at least 3 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You know the names of A to M in both forms and you can write a, b, c, d. Next: N to Z and the whole alphabet order.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: replay letter-name audio for A-M and repeat the matching exercises with letter cards."
    L.d["x_known_gaps"] = ["Letter-name audio (13 files, AUD-LN-a..m) MISSING; 2 'listen' exercises cannot run until then.", "Capital-letter formation is not authored (style undecided)."]
    return L


def l00_04():
    L = Lesson("L00-04", S, 4, "Letter names and shapes: N to Z, and the alphabet in order",
               ["Say or choose the name of each letter from N to Z when you hear it.",
                "Match the capital and lower-case form of each letter from N to Z.",
                "Put letters in alphabet order and say which letter comes before, after or between others.",
                "Copy the lower-case letters s, t, p and n with the right start and direction."],
               ["L00-03"], "Names and forms of A-M; alphabet order A-M; formation of a, b, c, d.",
               "Names of letters N-Z; capital/lower-case forms; the whole alphabet order; formation of s, t, p, n.",
               "L00-03: A-M names and case matching; look-alike letters.")
    b0 = L.block("intro", "What you will learn", "Today: letters N to Z, and the whole alphabet in order from A to Z.", "intro")
    names = " | ".join(f"{c}{c.lower()} {NAMES_IPA[c]}" for c in CAP[13:])
    b1 = L.block("explanation", "Letter names N to Z", "Listen to each name. Look at both forms. The letters p and q look alike, so look carefully.",
                 "teach", examples=[names], assets=_letter_audio(L, CAP[13:]))
    b2 = L.block("example", "Worked example: the alphabet in order",
                 "The alphabet has 26 letters. Say them in order: A B C D E F G H I J K L M N O P Q R S T U V W X Y Z. To find what comes after M, say the letters up to M: the next one is N.",
                 "worked_example", examples=["A B C D E F G H I J K L M", "N O P Q R S T U V W X Y Z"])
    b3 = L.block("image", "How to write s, t, p, n", "Follow the numbered arrows. Cues: " + " / ".join(f"{x}: {FORMATION[x]}" for x in "stpn"), "teach",
                 assets=[a_form(x, L.lid) for x in "stpn"])
    ex = []
    ex.append(L.sc("review", 1, "Tap one answer.", "Find the lower-case letter for capital D.", ["d", "b", "p"], "d", "Capital D pairs with d.", skill("alphabet.case_matching"), text=[], remed=b1, rem_note="Review of L00-03"))
    ex.append(L.match("guided", 1, "Match each capital letter to its lower-case letter.", "Match N to S.", [(c, c.lower()) for c in "NOPQRS"], "Each capital letter has a lower-case partner with the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.match("guided", 1, "Match each capital letter to its lower-case letter.", "Match T to Z.", [(c, c.lower()) for c in "TUVWXYZ"], "Each capital letter has a lower-case partner with the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.sc("guided", [0, 2], "Listen. Tap the letter you hear.", "Which letter is it?", ["p", "q", "b"], "q", "The name of this letter is 'cue'. q has a tail that goes down on the right.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-q", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["s", "z", "c"], "s", "This is the letter s.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-s", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["n", "m", "r"], "n", "This is the letter n: one hump.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-n", listen=True))
    ex.append(L.fill("independent", 1, "Type one capital letter.", "Type the capital letter for t.", ["T"], "The capital partner of t is T.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.sc("independent", 2, "Tap one answer.", "Which letter comes between M and O?", ["N", "L", "P"], "N", "The alphabet goes M, N, O.", skill("alphabet.order"), text=[], remed=b2))
    ex.append(L.order("independent", 2, "Put the letters in alphabet order.", "Put them in order.", ["C", "F", "M", "R", "W"], "Earlier letters come first: C, F, M, R, W.", skill("alphabet.order"), text=[], remed=b2))
    ex.append(L.sc("independent", 2, "Tap one answer.", "Which letter is the LAST letter of the alphabet?", ["Z", "A", "Y"], "Z", "The alphabet ends with Z.", skill("alphabet.order"), text=[], remed=b2))
    ex.append(L.written("writing", 3, "Do this on paper. Check with the list.", "Copy each lower-case letter three times on the line: s, t, p, n. Say the cue as you write.",
                        "RUB-S00-LETTER-COPY", ["s s s   t t t   p p p   n n n (each following the cue)"],
                        ["p written with the bump on the left", "t without the crossbar"], "Trace the model three times while saying the cue, then copy once from memory.",
                        skill("writing.letter_formation"), remed=b3, assets=[f"IMG-FORM-{x}" for x in "stpn"]))
    L.exblock("review", ex[:1], "Warm-up", "Remember what you learned before.")
    L.exblock("guided", ex[1:4], "Guided practice", "Try these with help. Read the hint if you are unsure.")
    L.exblock("independent", ex[4:10], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[10:], "Write the letters", "Copy the letters on paper.")
    a = []
    a.append(L.sc("assessment", 1, "Tap one answer.", "Find the lower-case letter for capital R.", ["r", "n", "h"], "r", "Capital R pairs with r.", skill("alphabet.case_matching"), text=[], remed=b1))
    a.append(L.sc("assessment", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["w", "v", "u"], "w", "This is the letter w.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-w", listen=True))
    a.append(L.sc("assessment", 2, "Tap one answer.", "Which letter comes next? P Q R _", ["S", "T", "U"], "S", "After R comes S.", skill("alphabet.order"), text=[], remed=b2))
    a.append(L.order("assessment", 2, "Put the letters in alphabet order.", "Put them in order.", ["B", "H", "P", "T", "X"], "Earlier letters come first: B, H, P, T, X.", skill("alphabet.order"), text=[], remed=b2))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Try to get at least 3 right (PROPOSAL, not decided).")
    L.block("summary", "Summary and next step", "You know all 26 letters in both forms and their order. Next, in Stage 01: the sounds the letters make, and reading your first words.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: replay letter-name audio for N-Z; practise alphabet order with a physical alphabet strip."
    L.d["x_known_gaps"] = ["Letter-name audio for N-Z MISSING; 4 'listen' exercises cannot run until then."]
    return L


def build():
    build_rubrics()
    return [l00_01(), l00_02(), l00_03(), l00_04()]
