"""Stage 00 - Print awareness and alphabet foundations. DRAFT lessons L00-01..L00-06 and L00-08..L00-10 (L00-07 waits for the handwriting-style decision).

Learner-read text in Stage 00 is *print exposure* (the learner looks at print; they are
not asked to decode it), so exercises here carry no decodability scope (text=[]).
"""
from lib import *
from letters import FORMATION
from gpc_data import GPCS, ORAL
from gpc_check import LEX
from phonics_helpers import rime
import alphabet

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
               "5 of 7 per letter group")


def l00_01():
    L = Lesson("L00-01", S, "Print: pictures, words, and where to start",
               ["Tell print (letters and words) apart from a picture.",
                "Show where to start reading a line and which way to move: left to right.",
                "Show the return sweep: at the end of a line, go to the left start of the next line.",
                "Find the first and the last word of a line by their position."],
               ["L00-14"], "The names of the letters (L00-11 to L00-14).",
               "Print carries a message. Reading goes left to right, then to the next line down. Words are the separate pieces on a line.",
               "L00-11 to L00-14: letter names.")
    lines = [["The", "dog", "sat"], ["on", "a", "log."]]
    L.block("intro", "What you will learn", "Today you will learn where to start reading and which way to go.", "intro", view="intro")
    b1 = L.block("explanation", "Print and pictures", "This is a picture. This is print. Print is made of letters.",
                 "teach", examples=["dog"], assets=[a_obj("dog")], view="picture_print", meta={"word": "dog", "image": "IMG-OBJ-dog"},
                 adult="The learner does not need to read any word in this lesson. Point to the picture, then to the letters.")
    b2 = L.block("image", "Which way do we go?",
                 "Start at the green dot on the left. Go to the right. At the end of the line, go down to the next line and start on the left again.",
                 "teach", view="path", meta={"layout": lines},
                 adult="Move your finger under the words while you say the line. Let the learner do it after you.")
    b3 = L.block("audio", "Listen and watch", "Listen, and watch the words.", "worked_example", view="read_along", meta={"layout": lines},
                 play=[a_sent("The dog sat on a log.", "L00-01")],
                 adult="Read slowly: 'The dog sat on a log.' Touch each word as you say it.")
    b4 = L.block("example", "Your turn: touch each word", "Touch each word. Start at the green dot.",
                 "worked_example", examples=["The dog sat", "on a log."], view="path_try", meta={"layout": lines})
    def words_in(layout):
        return [w for line in layout for w in line]

    def tap_word(phase, layout, ask, answer, why, remed):
        return L.sc(phase, 3, "Tap a word on the line.", ask, words_in(layout), answer, why, skill("print.concepts"), text=[], remed=remed,
                    interaction="tap_word", extra={"x_layout": layout}, hint="Reading starts on the left side and goes to the right.")

    def spots(phase, obj, ask, layout, places, answer, why, remed):
        """places: {option text: (line index, 'start'|'middle'|'end')}. The learner taps a place on the page, not a sentence."""
        e = L.sc(phase, obj, "Tap a place on the page.", ask, list(places), answer, why, skill("print.concepts"), text=[], remed=remed,
                 interaction="tap_spot", hint="Reading starts on the left side. Which side is left?",
                 extra={"x_layout": layout, "x_spots": [{"option": f"o{n+1}", "line": v[0], "at": v[1]} for n, v in enumerate(places.values())]})
        return e

    def print_or_picture(phase, w, remed):
        return L.sc(phase, 0, "Tap one.", "Which one is print?", ["picture", w], w,
                    "Print is made of letters. A picture is not print.", skill("print.concepts"),
                    hint="Print is writing with letters.", text=[], remed=remed, rem_note="Print vs picture",
                    assets=[a_obj(w)], extra={"x_option_media": {"o1": {"image": f"IMG-OBJ-{w}", "alt": f"a picture of a {w}"}}})
    ex = []
    ex.append(print_or_picture("guided", "dog", b1))
    ex.append(spots("guided", 1, "Where do you start reading this line? Tap the place.", [["The", "dog", "sat."]],
                    {"At the left": (0, "start"), "In the middle": (0, "middle"), "At the right": (0, "end")}, "At the left",
                    "You start at the left and move to the right.", b2))
    ex.append(L.order("guided", 1, "Touch the words in the order you read them.",
                      "Tap the words in reading order.", ["The", "dog", "sat."], "You read from left to right.",
                      skill("print.concepts"), text=[], remed=b2, scramble=False, layout=[["The", "dog", "sat."]], hint="Start on the left."))
    ex.append(tap_word("guided", [["The", "dog", "sat."]], "Which word do you read first? Tap it.", "The",
                       "The first word is the one on the left.", b4))
    ex.append(L.order("independent", [1, 2], "Touch the words in the order you read them.",
                      "Tap the words in reading order.", ["A", "cat", "ran", "to", "the", "box."],
                      "Read the top line from left to right. Then go to the left of the next line.",
                      skill("print.concepts"), text=[], remed=b4, scramble=False, hint="Finish the top line first.",
                      layout=[["A", "cat", "ran"], ["to", "the", "box."]]))
    ex.append(spots("independent", 2, "You finished the top line. Where do you go next? Tap the place.",
                    [["A", "cat", "ran"], ["to", "the", "box."]],
                    {"Start of the next line": (1, "start"), "Start of the top line": (0, "start"), "End of the next line": (1, "end")},
                    "Start of the next line", "After the end of a line, go to the left of the next line.", b2))
    ex.append(tap_word("independent", [["The", "dog", "sat", "on", "a", "log."]], "Which word do you read last? Tap it.", "log.",
                       "The last word is at the right end of the line.", b4))
    ex.append(L.written("writing", [1, 2], "Draw a line under each line of words. Start at the green dot.",
                        "Draw a line under each line of print. Start on the left, go to the right, then start the next line on the left.",
                        "RUB-S00-DIRECTION",
                        ["A line under line 1 drawn left to right, then a new line under line 2 drawn left to right"],
                        ["Starting at the right", "Going back to the start of the same line"],
                        "Put a green dot at the left of each line and ask the learner to start there.",
                        skill("print.concepts", "writing.prewriting"), remed=b2, mode="direction"))
    L.exercises[-1]["x_layout"] = [["A", "cat", "ran"], ["to", "the", "box."]]   # the practice page itself (no outside sheet needed)
    L.exblock("guided", ex[:4], "Guided practice", "Try these together.")
    L.exblock("independent", ex[4:7], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[7:], "Show it with a pencil", "Show the reading path with your finger or a pencil.")
    a = []
    a.append(print_or_picture("assessment", "cat", b1))
    a.append(L.order("assessment", [1, 2], "Touch the words in the order you read them.", "Tap the words in reading order.",
                     ["A", "pig", "ran", "to", "a", "pen."], "Read the top line from left to right. Then read the next line.", skill("print.concepts"),
                     text=[], remed=b4, scramble=False, layout=[["A", "pig", "ran"], ["to", "a", "pen."]]))
    a.append(spots("assessment", 2, "You finished the top line. There is one more line below. Where do you go next? Tap the place.",
                   [["A", "pig", "ran"], ["to", "a", "pen."]],
                   {"End of the next line": (1, "end"), "Start of the next line": (1, "start"), "Start of the top line": (0, "start")},
                   "Start of the next line", "After the end of a line, go to the left of the next line.", b2))
    a.append(tap_word("assessment", [["My", "cat", "is", "big."]], "Which word do you read first? Tap it.", "My",
                      "The first word is the one on the left.", b4))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Show what you know.")
    L.block("summary", "Summary and next step",
            "Print is writing. We start at the left, move to the right, and go to the start of the next line. Next: letters, words and sentences.",
            "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.exblock("review", [_heard(L, "review", 3, "e", ["a", "e", "i"], alphabet.HOME["e"]), _heard(L, "review", 3, "w", ["u", "w", "v"], alphabet.HOME["w"])], "Warm-up", "Remember what you learned before.")
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: repeat the 'Which way do we go?' image block with a physical finger-tracking activity, then retry."
    return L


def l00_02():
    L = Lesson("L00-02", S, "Letters, words and sentences",
               ["Tell one letter from a word.", "Tell a word from a sentence.",
                "Name the marks that end a sentence: period (.), question mark (?), exclamation mark (!).",
                "Count the words in a short sentence by their spaces.",
                "Draw the pre-writing strokes: vertical line, horizontal line, circle, slanted line."],
               ["L00-01"], "Print vs picture; reading direction; return sweep; first/last word on a line.",
               "A letter is one symbol. A word is letters together with a space on each side. A sentence is words that say a complete idea, starts with a capital letter and ends with . ? or !.",
               "L00-01: direction, return sweep, first and last word.")
    L.block("intro", "What you will learn", "Today you will learn about letters, words and sentences.", "intro", view="intro")
    b1 = L.block("explanation", "Letter, word, sentence",
                 "This is one letter. This is a word: letters with a space on each side. Some words have only one letter, like a and I. "
                 "This is a sentence: words that say a whole idea. It starts with a capital letter and ends with a mark.",
                 "teach", examples=["m", "mat", "The mat is wet."], view="units",
                 meta={"units": [{"kind": "letter", "text": "m"}, {"kind": "word", "text": "mat"}, {"kind": "one_letter_word", "text": "a"},
                                 {"kind": "one_letter_word", "text": "I"}, {"kind": "sentence", "text": "The mat is wet."}]},
                 adult="Show the spaces with your finger. One letter can be a word when it stands alone: a, I.")
    b2 = L.block("explanation", "Marks that end a sentence",
                 "Three marks can end a sentence: a period, a question mark and an exclamation mark. Listen to each sentence.",
                 "teach", examples=["The dog ran.", "Can the dog run?", "The dog ran!"], view="end_marks",
                 play=[a_sent("The dog ran.", "L00-02"), a_sent("Can the dog run?", "L00-02")],
                 adult="A period tells something. A question mark asks. An exclamation mark shows strong feeling. Change your voice for each one.")
    b3 = L.block("example", "Count the words",
                 "Point to the first word and say one. Move to the next word and say two. Move to the next word and say three.",
                 "worked_example", examples=["The dog sat."], view="count_words", meta={"layout": [["The", "dog", "sat."]]})
    b4 = L.block("image", "Lines and circles for writing", "Watch each line. Then trace it with your finger.",
                 "teach", view="strokes", meta={"strokes": ["down", "across", "circle", "slant"]},
                 adult="Down: top to bottom. Across: left to right. Circle: go round to the left and close it. Slant: top to bottom.")
    ex = []
    ex.append(L.sc("review", 1, "Tap a place on the page.", "Where do you start reading this line? Tap the place.", ["At the right", "At the left", "In the middle"], "At the left",
                   "You start at the left and move to the right.", skill("print.concepts"), text=[],
                   remed=LESSONS["L00-01"].d["blocks"][2]["block_id"], rem_note="Review of L00-01", interaction="tap_spot",
                   hint="Reading starts on the left side. Which side is left?",
                   extra={"x_layout": [["A", "cat", "sat."]], "x_spots": [{"option": "o1", "line": 0, "at": "end"}, {"option": "o2", "line": 0, "at": "start"},
                                                                          {"option": "o3", "line": 0, "at": "middle"}]}))
    ex.append(L.sc("guided", 0, "Tap one answer.", "Which one is ONE letter?", ["m", "mat", "The mat"], "m", "A letter is a single symbol.",
                   skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.sc("guided", 0, "Tap one answer.", "Which one is ONE word?", ["s", "sat", "sat on"], "sat",
                   "A word is letters together with a space on each side. Sat is one word.", skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.sc("guided", 1, "Tap one answer.", "Which one is a sentence?", ["dog", "The dog ran.", "ran"], "The dog ran.",
                   "A sentence says a whole idea, starts with a capital letter and ends with a mark.", skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.ms("guided", 2, "Tap ALL the right answers.", "Which marks can end a sentence?", [".", "?", "!", ",", "m"], [".", "?", "!"],
                   "A period, a question mark and an exclamation mark can end a sentence.", skill("print.word_sentence"), text=[], remed=b2))
    ex.append(L.sc("guided", 3, "Tap one answer.", "How many words are in this line?", ["2", "3", "4"], "3", "There are three words. Look for the spaces.",
                   skill("print.word_sentence"), text=[], remed=b3, target={"kind": "line", "text": "The dog sat."}, hint="Point to each word and count."))
    ex.append(L.sc("independent", 3, "Tap one answer.", "How many words are in this line?", ["3", "4", "5"], "4", "There are four words. Look for the spaces.",
                   skill("print.word_sentence"), text=[], remed=b3, target={"kind": "line", "text": "A big dog ran."}, hint="Point to each word and count."))
    ex.append(L.sc("independent", 1, "Tap one answer.", "Which sentence starts with a capital letter?", ["the cat sat.", "The cat sat."], "The cat sat.",
                   "A sentence starts with a capital letter.", skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.match("independent", [0, 1], "Match each one to its name: a letter, a word, or a sentence.", "Match.", [("m", "a letter"), ("mat", "a word"), ("The cat sat.", "a sentence")],
                      "A word has a space on each side. A sentence starts with a capital letter and ends with a mark.",
                      skill("print.word_sentence"), text=[], remed=b1))
    ex.append(L.sc("independent", 2, "Tap one answer.", "Listen to the sentence. Which mark goes at the end?", [".", "?", "!"], "?", "This sentence asks something. It ends with a question mark.",
                   skill("print.word_sentence"), text=[], remed=b2, audio=a_sent("Can it run?", "L00-02"), target={"kind": "line", "text": "Can it run _"}, hint="Does the voice ask or tell?"))
    ex.append(L.written("writing", 4, "Draw each line and circle. Do it slowly.",
                        "Draw each stroke five times on a lined page: a line down, a line across, a circle, a slanted line.",
                        "RUB-S00-PREWRITE",
                        ["Five clear lines down, five lines across, five closed circles, five slants"],
                        ["Drawing lines upward", "Circles not closed"], "Show each stroke with the pencil first; then trace dotted models.",
                        skill("writing.prewriting"), remed=b4, mode="strokes"))
    L.exblock("review", ex[:1], "Warm-up", "Remember what you learned before.")
    L.exblock("guided", ex[1:6], "Guided practice", "Try these together.")
    L.exblock("independent", ex[6:10], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[10:], "Pre-writing", "Draw the lines and circles.")
    a = []
    a.append(L.sc("assessment", 0, "Tap one answer.", "Which one is ONE letter?", ["t", "tap", "The tap"], "t", "A letter is a single symbol.", skill("print.word_sentence"), text=[], remed=b1))
    a.append(L.sc("assessment", 3, "Tap one answer.", "How many words are in this line?", ["3", "4", "5"], "4", "There are four words. Look for the spaces.",
                   skill("print.word_sentence"), text=[], remed=b3, target={"kind": "line", "text": "My dog can run."}, hint="Point to each word and count."))
    a.append(L.sc("assessment", 1, "Tap one answer.", "Which one is a sentence?", ["cat", "A cat sat.", "sat"], "A cat sat.", "A sentence starts with a capital and ends with a mark.", skill("print.word_sentence"), text=[], remed=b1))
    a.append(L.sc("assessment", 2, "Tap one answer.", "Listen to the sentence. Which mark goes at the end?", [".", "?", "!"], "?", "This sentence asks something. It ends with a question mark.",
                   skill("print.word_sentence"), text=[], remed=b2, audio=a_sent("Can it hop?", "L00-02"), target={"kind": "line", "text": "Can it hop _"}, hint="Does the voice ask or tell?"))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Show what you know.")
    L.block("summary", "Summary and next step", "A letter, a word and a sentence are different. Sentences start with a capital letter and end with . ? or !. Next: the names of the letters.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: redo the worked example of counting words with real sentences; use physical word cards."
    L.d["x_known_gaps"] = ["The app cannot judge handwriting: an adult or the learner checks it with the list."]
    return L


CAP = list("ABCDEFGHIJKLMNOPQRSTUVWXYZ")


def _letter_audio(L, letters):
    return [a_letter_name(x.lower(), L.lid) for x in letters]


def l00_03():
    L = Lesson("L00-03", S, "Capital and small letters: A to M",
               ["Say or choose the name of each letter from A to M when you hear it.",
                "Match the capital and lower-case form of each letter from A to M.",
                "Tell look-alike letters apart (b and d, and others).",
                "Copy the lower-case letters a, b, c and d with the right start and direction."],
               ["L00-02"], "Letters, words, sentences; pre-writing strokes (circle, vertical line).",
               "Names of letters A-M; capital and lower-case forms; alphabet order A-M; formation of a, b, c, d.",
               "L00-02: letter vs word vs sentence; strokes.")
    L.block("intro", "What you will learn", "Every letter has a name, a capital form and a small form. Today: A to M.", "intro", view="intro")
    b1 = L.block("explanation", "Letter names A to M", "Tap a letter to hear its name. Look at the capital letter and the small letter.",
                 "teach", examples=[c + c.lower() for c in CAP[:13]], assets=_letter_audio(L, CAP[:13]), view="letter_names", meta={"letters": [c.lower() for c in CAP[:13]]},
                 adult="These are the letter NAMES. The sounds the letters make in words come later, in Stage 01.")
    b2 = L.block("example", "Look-alike letters: b and d",
                 "b and d look alike. For b, draw the line first, then the bump. For d, draw the round part first, then the line.",
                 "worked_example", examples=["b", "d"], view="formation", meta={"letters": ["b", "d"]}, assets=[a_form("b", L.lid), a_form("d", L.lid)])
    b3 = L.block("image", "How to write a, b, c, d", "Cues: " + " / ".join(f"{x}: {FORMATION[x]}" for x in "abcd"), "teach",
                 say="Watch how to write the letter. Then trace it with your finger.", assets=[a_form(x, L.lid) for x in "abcd"], view="formation", meta={"letters": list("abcd")},
                 adult="Say each step aloud while the learner traces. Check the start point and the direction first, the shape second.")
    ex = []
    ex.append(L.sc("review", 0, "Tap one answer.", "Which one is ONE word?", ["s", "sat", "sat on"], "sat",
                   "A word is letters together with a space on each side. Sat is one word.", skill("print.word_sentence"), text=[],
                   remed=LESSONS["L00-02"].d["blocks"][1]["block_id"], rem_note="Review of L00-02"))
    ex.append(L.sc("guided", 1, "Tap one answer.", "Look at this capital letter. Tap its small letter.", ["b", "d", "p"], "b", "Capital B and lower-case b have the same name. Look for the line first, then the bump on the right.", target={"kind": "grapheme", "text": "B"}, tags=skill("alphabet.case_matching"), text=[], remed=b2))
    ex.append(L.match("guided", 1, "Match each capital letter to its small letter.", "Match A to F.",
                      [(c, c.lower()) for c in "ABCDEF"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.match("guided", 1, "Match each capital letter to its small letter.", "Match G to M.",
                      [(c, c.lower()) for c in "GHIJKLM"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.sc("guided", [0, 2], "Listen. Tap the letter you hear.", "Which letter is it?", ["b", "d", "p"], "d",
                   "This is the letter d. It starts with the round part, then the line on the right.", skill("alphabet.letter_names"), text=[], remed=b2,
                   audio="AUD-LN-d", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["g", "c", "j"], "g", "This is the letter g.",
                   skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-g", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["m", "n", "h"], "m", "This is the letter m: two humps.",
                   skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-m", listen=True))
    ex.append(L.sc("independent", 1, "Tap one letter.", "Look at this letter. Tap its small form.", ['H', 'n', 'h'], "h", "The small partner of H is h.",
                   skill("alphabet.case_matching"), text=[], remed=b1, target={"kind": "grapheme", "text": "H"}, hint="Look at the size and the shape."))
    ex.append(L.sc("independent", 1, "Tap one letter.", "Look at this letter. Tap its capital form.", ['e', 'E', 'F'], "E", "The capital partner of e is E.",
                   skill("alphabet.case_matching"), text=[], remed=b1, target={"kind": "grapheme", "text": "e"}, hint="Look at the size and the shape."))
    ex.append(L.order("independent", 0, "Put the letters in alphabet order.", "Put them in order.", ["A", "B", "C", "D"], "The alphabet goes A, B, C, D.",
                      skill("alphabet.order"), text=[], remed=b1))
    ex.append(L.sc("independent", 0, "Tap one answer.", "Which letter comes next?", ["F", "D", "E"], "D", "After C comes D.", target={"kind": "line", "text": "A B C _"}, tags=skill("alphabet.order"), text=[], remed=b1))
    ex.append(L.written("writing", 3, "Write each letter three times. Say the steps as you write.", "Copy each lower-case letter three times on the line: a, b, c, d. Say the cue as you write.",
                        "RUB-S00-LETTER-COPY", ["a a a   b b b   c c c   d d d (each following the cue)"],
                        ["b and d reversed", "a, c, d started at the bottom"], "Trace the model three times while saying the cue, then copy once from memory.",
                        skill("writing.letter_formation"), remed=b3, assets=[f"IMG-FORM-{x}" for x in "abcd"], mode="letters"))
    L.exercises[-1]["x_letters"] = list("abcd")
    L.exblock("review", ex[:1], "Warm-up", "Remember what you learned before.")
    L.exblock("guided", ex[1:5], "Guided practice", "Try these together.")
    L.exblock("independent", ex[5:11], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[11:], "Write the letters", "Copy the letters on paper.")
    a = []
    a.append(L.sc("assessment", 1, "Tap one answer.", "Look at this capital letter. Tap its small letter.", ["g", "q", "c"], "g", "Capital G pairs with g.", target={"kind": "grapheme", "text": "G"}, tags=skill("alphabet.case_matching"), text=[], remed=b1))
    a.append(L.sc("assessment", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["k", "h", "l"], "k", "This is the letter k.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-k", listen=True))
    a.append(L.match("assessment", 1, "Match each capital letter to its small letter.", "Match.", [(c, c.lower()) for c in "JKLM"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    a.append(L.sc("assessment", 1, "Tap one letter.", "Look at this letter. Tap its small form.", ['f', 't', 'F'], "f", "The small partner of F is f.",
                   skill("alphabet.case_matching"), text=[], remed=b1, target={"kind": "grapheme", "text": "F"}, hint="Look at the size and the shape."))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Show what you know.")
    L.block("summary", "Summary and next step", "You know the names of A to M in both forms and you can write a, b, c, d. Next: N to Z and the whole alphabet order.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: replay letter-name audio for A-M and repeat the matching exercises with letter cards."
    L.d["x_known_gaps"] = ["Capital-letter formation is not authored (style undecided)."]
    return L


def l00_04():
    L = Lesson("L00-04", S, "Capital and small letters: N to Z, and the alphabet in order",
               ["Say or choose the name of each letter from N to Z when you hear it.",
                "Match the capital and lower-case form of each letter from N to Z.",
                "Put letters in alphabet order and say which letter comes before, after or between others.",
                "Copy the lower-case letters s, t, p and n with the right start and direction."],
               ["L00-03"], "Names and forms of A-M; alphabet order A-M; formation of a, b, c, d.",
               "Names of letters N-Z; capital/lower-case forms; the whole alphabet order; formation of s, t, p, n.",
               "L00-03: A-M names and case matching; look-alike letters.")
    L.block("intro", "What you will learn", "Today: the letters N to Z, and the whole alphabet in order.", "intro", view="intro")
    b1 = L.block("explanation", "Letter names N to Z", "Tap a letter to hear its name. Look at the capital letter and the small letter.",
                 "teach", examples=[c + c.lower() for c in CAP[13:]], assets=_letter_audio(L, CAP[13:]), view="letter_names", meta={"letters": [c.lower() for c in CAP[13:]]},
                 adult="p and q look alike: compare them side by side. These are the letter names, not the sounds.")
    b2 = L.block("example", "The alphabet in order",
                 "Say the letters in order. To find what comes after a letter, say the letters up to it, then say the next one.",
                 "worked_example", examples=["A B C D E F G H I J K L M", "N O P Q R S T U V W X Y Z"], view="letter_names",
                 meta={"letters": [c.lower() for c in CAP], "ordered": True}, assets=_letter_audio(L, CAP))
    b3 = L.block("image", "How to write s, t, p, n", "Cues: " + " / ".join(f"{x}: {FORMATION[x]}" for x in "stpn"), "teach",
                 say="Watch how to write the letter. Then trace it with your finger.", assets=[a_form(x, L.lid) for x in "stpn"], view="formation", meta={"letters": list("stpn")},
                 adult="Say each step aloud while the learner traces. Check the start point and the direction first, the shape second.")
    ex = []
    ex.append(L.sc("review", 1, "Tap one answer.", "Look at this capital letter. Tap its small letter.", ["d", "b", "p"], "d", "Capital D pairs with d.", target={"kind": "grapheme", "text": "D"}, tags=skill("alphabet.case_matching"), text=[], remed=b1, rem_note="Review of L00-03"))
    ex.append(L.match("guided", 1, "Match each capital letter to its small letter.", "Match N to S.", [(c, c.lower()) for c in "NOPQRS"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.match("guided", 1, "Match each capital letter to its small letter.", "Match T to Z.", [(c, c.lower()) for c in "TUVWXYZ"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=b1))
    ex.append(L.sc("guided", [0, 2], "Listen. Tap the letter you hear.", "Which letter is it?", ["p", "q", "b"], "q", "This is the letter q. It has a tail that goes down on the right.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-q", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["s", "z", "c"], "s", "This is the letter s.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-s", listen=True))
    ex.append(L.sc("independent", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["n", "m", "r"], "n", "This is the letter n: one hump.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-n", listen=True))
    ex.append(L.sc("independent", 1, "Tap one letter.", "Look at this letter. Tap its capital form.", ['t', 'F', 'T'], "T", "The capital partner of t is T.",
                   skill("alphabet.case_matching"), text=[], remed=b1, target={"kind": "grapheme", "text": "t"}, hint="Look at the size and the shape."))
    ex.append(L.sc("independent", 2, "Tap one answer.", "Which letter goes in the space?", ["L", "N", "P"], "N", "The alphabet goes M, N, O.", target={"kind": "line", "text": "M _ O"}, tags=skill("alphabet.order"), text=[], remed=b2))
    ex.append(L.order("independent", 2, "Put the letters in alphabet order.", "Put them in order.", ["C", "F", "M", "R", "W"], "Earlier letters come first: C, F, M, R, W.", skill("alphabet.order"), text=[], remed=b2))
    ex.append(L.sc("independent", 2, "Tap one answer.", "Which letter is the LAST letter of the alphabet?", ["Z", "A", "Y"], "Z", "The alphabet ends with Z.", skill("alphabet.order"), text=[], remed=b2))
    ex.append(L.written("writing", 3, "Write each letter three times. Say the steps as you write.", "Copy each lower-case letter three times on the line: s, t, p, n. Say the cue as you write.",
                        "RUB-S00-LETTER-COPY", ["s s s   t t t   p p p   n n n (each following the cue)"],
                        ["p written with the bump on the left", "t without the crossbar"], "Trace the model three times while saying the cue, then copy once from memory.",
                        skill("writing.letter_formation"), remed=b3, assets=[f"IMG-FORM-{x}" for x in "stpn"], mode="letters"))
    L.exercises[-1]["x_letters"] = list("stpn")
    L.exblock("review", ex[:1], "Warm-up", "Remember what you learned before.")
    L.exblock("guided", ex[1:4], "Guided practice", "Try these together.")
    L.exblock("independent", ex[4:10], "Independent practice", "Now try these by yourself.")
    L.exblock("writing", ex[10:], "Write the letters", "Copy the letters on paper.")
    a = []
    a.append(L.sc("assessment", 1, "Tap one answer.", "Look at this capital letter. Tap its small letter.", ["r", "n", "h"], "r", "Capital R pairs with r.", target={"kind": "grapheme", "text": "R"}, tags=skill("alphabet.case_matching"), text=[], remed=b1))
    a.append(L.sc("assessment", 0, "Listen. Tap the letter you hear.", "Which letter is it?", ["w", "v", "u"], "w", "This is the letter w.", skill("alphabet.letter_names"), text=[], remed=b1, audio="AUD-LN-w", listen=True))
    a.append(L.sc("assessment", 2, "Tap one answer.", "Which letter comes next?", ["T", "U", "S"], "S", "After R comes S.", target={"kind": "line", "text": "P Q R _"}, tags=skill("alphabet.order"), text=[], remed=b2))
    a.append(L.order("assessment", 2, "Put the letters in alphabet order.", "Put them in order.", ["B", "H", "P", "T", "X"], "Earlier letters come first: B, H, P, T, X.", skill("alphabet.order"), text=[], remed=b2))
    L.exblock("assessment", a, "Check what you learned", "Four questions. Show what you know.")
    L.block("summary", "Summary and next step", "You know all 26 letters in both forms and their order. Next: writing the small letters.", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": "3 of 4", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "If 2 or fewer are correct: replay letter-name audio for N-Z; practise alphabet order with a physical alphabet strip."
    return L


# ---------------------------------------------------------------- L00-05 / L00-06: letter formation
def _heard(L, phase, obj, letter, options, remed, why=None, note=""):
    L.sc(phase, obj, "Listen. Tap the letter you hear.", "Which letter is it?", options, letter, why or f"This is the letter {letter}.",
         skill("alphabet.letter_names"), text=[], remed=remed, rem_note=note, audio=a_letter_name(letter, L.lid), listen=True, hint="Look at the shape of each letter.")
    return L.exercises[-1]["exercise_id"]


def _shape(L, phase, obj, ask, options, answer, why, remed, hint, target=None):
    """A question about how a letter is made. answer: one letter, or a list for 'tap all'."""
    kw = dict(target={"kind": "grapheme", "text": target}) if target else {}
    if isinstance(answer, list):
        return L.ms(phase, obj, "Tap ALL the right letters.", ask, options, answer, why, skill("writing.letter_formation"), hint=hint, text=[], remed=remed, **kw)
    return L.sc(phase, obj, "Tap one letter.", ask, options, answer, why, skill("writing.letter_formation"), hint=hint, text=[], remed=remed, **kw)


def _copy(L, obj, letters, remed, errors):
    e = L.written("writing", obj, "Write each letter three times. Say the steps as you write.",
                  "Copy each lower-case letter three times on the line: " + ", ".join(letters) + ". Say the cue as you write.", "RUB-S00-LETTER-COPY",
                  ["   ".join(" ".join(x * 3) for x in letters) + " (each following the cue)"], errors,
                  "Trace the model three times while saying the cue, then copy once from memory.", skill("writing.letter_formation"),
                  remed=remed, assets=[a_form(x, L.lid) for x in letters], mode="letters")
    L.exercises[-1]["x_letters"] = list(letters)
    return e


def _forms(L, title, letters, phase, say, adult):
    return L.block("image" if phase == "teach" else "example", title, "Cues: " + " / ".join(f"{x}: {FORMATION[x]}" for x in letters), phase, say=say,
                   examples=list(letters) if phase != "teach" else None, assets=[a_form(x, L.lid) for x in letters], view="formation", meta={"letters": list(letters)}, adult=adult)


TRACE = "Say each step aloud while the learner traces. Check the start point and the direction first, the shape second."


def _finish(L, a, n, passing, summary, remediation, gaps=()):
    L.exblock("assessment", a, "Check what you learned", f"{n} questions. Show what you know.")
    L.block("summary", "Summary and next step", summary, "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": passing, "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = remediation
    L.d["x_known_gaps"] = list(gaps)
    return L


HAND = "The app cannot judge handwriting: an adult or the learner checks it with the list."


def l00_05():
    L = Lesson("L00-05", S, "Writing round letters",
               ["Write the round letters c, o, a, d, g, q and e with the right start and direction.",
                "Tell round letters apart by their line: no line, a tall line, a line with a tail.",
                "Say or choose the name of a letter when you hear it."],
               ["L00-04"], "Names and forms of all 26 letters; formation of a, b, c, d, s, t, p, n.",
               "The round start (from the right, round to the left) shared by c, o, a, d, g and q; the different start of e; tails below the line.",
               "L00-04: N-Z names; alphabet order.")
    L.block("intro", "What you will learn", "Today you will write round letters.", "intro")
    b1 = _forms(L, "Letters that start like c", "coadgq", "teach", "These letters start with the same round line. Watch. Then trace with your finger.",
                "All six start on the right and go round to the left. If the learner starts at the bottom or goes the other way, trace the letter c again first.")
    b2 = _forms(L, "The letter e starts in the middle", "e", "teach", "The letter e starts in the middle. Watch. Then trace with your finger.", TRACE)
    b3 = _forms(L, "From c to a, d and g", "cadg", "worked_example", "First write the round part. Then add the line. Watch and trace.",
                "Let the learner see that the round part stays the same. Only the line changes: short, tall, or with a tail.")
    r = [_heard(L, "review", 2, "z", ["z", "x", "s"], LESSONS["L00-04"].d["blocks"][1]["block_id"], note="Review of L00-04")]
    L.exblock("review", r, "Warm-up", "Remember what you learned before.")
    g = [_shape(L, "guided", 1, "Look at this letter. Tap the letter that starts with the same round line.", ["a", "l", "v"], "a", "The letter a starts with the same round line as the letter c.", b1, "Look for a round part.", "c"),
         _shape(L, "guided", 1, "Tap ALL the letters with a round part.", ["o", "d", "l", "v"], ["o", "d"], "The letters o and d have a round part.", b1, "Trace each letter with your finger."),
         _shape(L, "guided", 1, "Which letter has a tall line?", ["a", "d", "c"], "d", "The letter d has a round part and a tall line.", b3, "Which letter goes up to the top line?"),
         _shape(L, "guided", 1, "Which letter has a tail under the line?", ["o", "g", "a"], "g", "The letter g has a tail that goes under the line.", b3, "Which letter goes below the others?")]
    L.exblock("guided", g, "Guided practice", "Try these together.")
    i = [_heard(L, "independent", 2, "q", ["q", "g", "d"], b1, "This is the letter q. Its tail goes straight down."),
         _heard(L, "independent", 2, "e", ["c", "e", "o"], b2),
         _shape(L, "independent", 1, "Which letter starts in the middle?", ["o", "a", "e"], "e", "The letter e starts in the middle.", b2, "Trace each letter with your finger."),
         _shape(L, "independent", 1, "Tap ALL the letters with a tail under the line.", ["g", "e", "q", "d"], ["g", "q"], "The letters g and q have a tail under the line.", b1, "Which letters go below the others?"),
         L.match("independent", 2, "Match each capital letter to its small letter.", "Match.", [(c, c.lower()) for c in "ADGQE"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=LESSONS["L00-03"].d["blocks"][1]["block_id"])]
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    w = [_copy(L, 0, "coad", b1, ["Starting at the bottom", "Going round to the right", "The round part of a and d is not closed"]),
         _copy(L, 0, "gqe", b2, ["The tail of g and q does not go under the line", "e started at the top like c"])]
    L.exblock("writing", w, "Write the letters", "Copy the letters on paper.")
    a = [_heard(L, "assessment", 2, "d", ["d", "a", "g"], b3),
         _shape(L, "assessment", 1, "Which letter has a tail under the line?", ["d", "q", "o"], "q", "The letter q has a tail that goes under the line.", b1, "Which letter goes below the others?"),
         _shape(L, "assessment", 1, "Look at this letter. Tap the letter that starts with the same round line.", ["t", "o", "k"], "o", "The letter o starts with the same round line as the letter c.", b1, "Look for a round part.", "c"),
         _shape(L, "assessment", 1, "Which letter starts in the middle?", ["c", "g", "e"], "e", "The letter e starts in the middle.", b2, "Trace each letter with your finger.")]
    return _finish(L, a, "Four", "3 of 4", "The letters c, o, a, d, g and q start with the same round line. The letter e starts in the middle. Next: letters that start with a line.",
                   "If 2 or fewer are correct: trace c, then a, then d with a finger in sand or on the table before using a pencil again.", [HAND])


def l00_06():
    L = Lesson("L00-06", S, "Writing letters with lines, humps and slants",
               ["Write the line letters l, t, i, j, u and y with the right start and direction.",
                "Write the hump letters h, b, n, m, r, p and k with the right start and direction.",
                "Write the slant letters v, w, x and z with the right start and direction.",
                "Tell letters apart by their shape: a dot, humps, a tall line, slanted lines."],
               ["L00-05"], "Formation of the round letters c, o, a, d, g, q, e; names and forms of all 26 letters.",
               "Three groups of letters by first movement: a line down; down, back up and over; slanted lines.",
               "L00-05: round letters.")
    L.block("intro", "What you will learn", "Today you will write letters with lines, humps and slants.", "intro")
    b1 = _forms(L, "Letters that start with a line down", "ltijuy", "teach", "These letters start with a line. Watch. Then trace with your finger.",
                "One group at a time is enough for one sitting. The letter y has two slanted lines, and its tail goes under the line.")
    b2 = _forms(L, "Letters with a hump or a bump", "hbnmrpk", "teach", "Go down. Go back up. Then go over. Watch, and trace with your finger.",
                "The pencil goes back up on the same line. Check that it does not leave the paper, except for the letter k.")
    b3 = _forms(L, "Letters with slanted lines", "vwxz", "teach", "These letters have slanted lines. Watch. Then trace with your finger.", TRACE)
    b4 = _forms(L, "From n to m and h", "nmh", "worked_example", "One hump, two humps, or a tall line first. Watch and trace.",
                "Count the humps together: n has one, m has two. The letter h is like n with a tall line.")
    r = [_shape(L, "review", 3, "Which letter has a tail under the line?", ["a", "g", "e"], "g", "The letter g has a tail that goes under the line.", LESSONS["L00-05"].d["blocks"][1]["block_id"], "Which letter goes below the others?")]
    L.exblock("review", r, "Warm-up", "Remember what you learned before.")
    g = [_shape(L, "guided", 0, "Tap ALL the letters with a dot.", ["i", "l", "j", "u"], ["i", "j"], "The letters i and j have a dot.", b1, "Look above each letter."),
         _shape(L, "guided", 1, "Which letter has two humps?", ["n", "m", "h"], "m", "The letter m has two humps.", b4, "Count the humps in each letter."),
         _shape(L, "guided", 1, "Which letter has a line first and then a bump?", ["b", "d", "q"], "b", "For the letter b, write the line first, then the bump.", b2, "Trace each letter with your finger."),
         _shape(L, "guided", 2, "Tap ALL the letters with slanted lines.", ["v", "n", "w", "u"], ["v", "w"], "The letters v and w have slanted lines.", b3, "Look for lines that lean.")]
    L.exblock("guided", g, "Guided practice", "Try these together.")
    i = [_heard(L, "independent", 3, "y", ["y", "v", "u"], b1, "This is the letter y. It has a tail under the line."),
         _heard(L, "independent", 3, "k", ["h", "k", "x"], b2),
         _heard(L, "independent", 3, "r", ["n", "r", "m"], b2),
         _shape(L, "independent", 3, "Which letter has a tall line?", ["n", "r", "h"], "h", "The letter h has a tall line and one hump.", b4, "Which letter goes up to the top line?"),
         L.match("independent", 3, "Match each capital letter to its small letter.", "Match.", [(c, c.lower()) for c in "BHNRK"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=LESSONS["L00-04"].d["blocks"][1]["block_id"])]
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    w = [_copy(L, 0, "ltijuy", b1, ["Starting at the bottom", "The dot or the short line across is missing"]),
         _copy(L, 1, "hbnmrpk", b2, ["Lifting the pencil before the hump", "b written as d", "p does not go under the line"]),
         _copy(L, 2, "vwxz", b3, ["Round corners in v and w", "z written the other way round"])]
    L.exblock("writing", w, "Write the letters", "Copy the letters on paper.")
    a = [_heard(L, "assessment", 3, "j", ["i", "j", "g"], b1),
         _shape(L, "assessment", 1, "Which letter has one hump?", ["m", "n", "v"], "n", "The letter n has one hump.", b4, "Count the humps in each letter."),
         _shape(L, "assessment", 2, "Which letter has slanted lines?", ["x", "h", "u"], "x", "The letter x has two slanted lines.", b3, "Look for lines that lean."),
         _shape(L, "assessment", 0, "Which letter has a dot?", ["l", "t", "i"], "i", "The letter i has a dot.", b1, "Look above each letter.")]
    return _finish(L, a, "Four", "3 of 4", "You can write letters with lines, humps and slants. Next: listening for words that rhyme.",
                   "If 2 or fewer are correct: go back to the group with mistakes and trace one letter at a time. Do not correct speed or size yet.",
                   [HAND, "The curriculum map lists 24 letters for L00-05 and L00-06. The letter s is written in L00-04; the letter f is first written in L01-05.", "Seventeen letters are a lot for one sitting: whether to split this lesson is a question for the reviewer."])


# ---------------------------------------------------------------- L00-08 / L00-09: sound play, by ear and picture (nothing to read)
def _pics(options):
    return {f"o{n + 1}": {"image": a_obj(w), "alt": f"a picture of a {w}"} for n, w in enumerate(options)}


def _hear_first(L, options):
    """The learner can hear the word of every picture before choosing."""
    return [a_word(w, L.lid) for w in options]


def _pic_q(L, phase, obj, kind, target, options, answer, remed):
    """kind: rhyme | initial. The target is heard (word or sound), the options are pictures. Checked again by validate.py (x_logic)."""
    word = not target.startswith("/")
    if kind == "rhyme":
        ask, why, hint = "Listen to the word. Tap the picture that rhymes with it.", f"{target.capitalize()} and {answer} rhyme. They end with the same sounds.", "Say both words aloud. Listen to the end."
    else:
        ask = "Listen to the word. Tap the picture that starts with the same sound." if word else "Listen. Tap the picture that starts with this sound."
        why = f"{target.capitalize()} and {answer} start with the same sound." if word else f"The word {answer} starts with this sound."
        hint = "Say each word slowly. Listen to the start."
    g = None if word else next(x["grapheme"] for x in GPCS if x["phoneme"] == target)
    e = L.sc(phase, obj, ask, ask, options, answer, why, skill("phonemic.awareness"), hint=hint, text=[], remed=remed,
             audio=a_word(target, L.lid) if word else a_phoneme(g, target, L.lid), target={"kind": "picture", "text": target} if word else None,
             assets=_hear_first(L, options) + ([a_obj(target)] if word else []), extra={"x_option_media": _pics(options)})
    if word:
        same = [o for o in options if (rime(o) == rime(target) if kind == "rhyme" else LEX[o]["pairs"][0][1] == LEX[target]["pairs"][0][1])]
        assert same == [answer], (L.lid, kind, target, same)
    L.exercises[-1]["x_logic"] = {"kind": kind, "target": LEX[target]["pairs"][0][1] if word and kind == "initial" else target, "expected": [answer]}
    return e


def _pic_pair(L, phase, obj, kind, options, answers, remed):
    x, y = answers
    if kind == "rhyme":
        ask, why, hint = "Tap the two pictures that rhyme.", f"{x.capitalize()} and {y} rhyme. They end with the same sounds.", "Tap Listen under each picture. Which two end the same way?"
    else:
        ask, why, hint = "Tap the two pictures that start with the same sound.", f"{x.capitalize()} and {y} start with the same sound.", "Tap Listen under each picture. Which two start the same way?"
    e = L.ms(phase, obj, ask, ask, options, answers, why, skill("phonemic.awareness"), hint=hint, text=[], remed=remed, assets=_hear_first(L, options),
             extra={"x_option_media": _pics(options)})
    L.exercises[-1]["x_logic"] = {"kind": f"{kind}_pair", "target": "", "expected": sorted(answers)}
    return e


def _beats(L, phase, obj, w, remed):
    n = ORAL[w][1] if w in ORAL else 1
    many = {1: "one beat", 2: "two beats", 3: "three beats"}[n]
    e = L.sc(phase, obj, "Listen to the word. Clap it. How many beats do you hear?", "How many beats?", ["1", "2", "3"], str(n), f"The word {w} has {many}.",
             skill("phonemic.awareness"), hint="Say the word slowly. Clap once for each beat.", text=[], remed=remed, audio=a_word(w, L.lid),
             target={"kind": "picture", "text": w}, assets=[a_obj(w)], interaction="count_beats", say="Listen to the word. Clap it. How many beats do you hear?")
    L.exercises[-1]["x_logic"] = {"kind": "beats", "target": str(n), "word": w, "expected": [str(n)]}
    return e


def _picture_words(L, title, body, groups, phase, adult, sounds=None):
    ws = [w for g in groups for w in g]
    return L.block("audio", title, body, phase, view="picture_words", assets=[a_word(w, L.lid) for w in ws] + [a_obj(w) for w in ws] + (sounds or []),
                   meta={"groups": [{"words": g, **({"sound": sounds[n].lower()} if sounds else {})} for n, g in enumerate(groups)]}, adult=adult)


def l00_08():
    L = Lesson("L00-08", S, "Sound play: words that rhyme, and beats in words",
               ["Hear when two words rhyme.", "Find the word that rhymes with a word you hear.", "Clap the beats in a word and count them.", "Keep writing the letters h, n and m."],
               ["L00-06"], "Can listen to a word and point to its picture.",
               "Rhyme: words that end with the same sounds. Beats (syllables) in spoken words of one, two and three beats. By ear only: no reading.",
               "L00-06: letter shapes.")
    L.block("intro", "What you will learn", "Today you will listen and play with words. There is nothing to read.", "intro")
    b1 = _picture_words(L, "Words that rhyme", "These words rhyme. They end with the same sounds. Tap each picture and listen.",
                        [["cat", "hat"], ["fox", "box"], ["sun", "bun"]], "teach", "Say each pair aloud and stretch the end: c-at, h-at. Ask the learner to say it with you.")
    b2 = L.block("audio", "Beats in words", "Every word has beats. Listen. Then tap one circle for each beat.", "worked_example", view="beats",
                 assets=[a_word(w, L.lid) for w in ("cat", "apple", "banana")] + [a_obj(w) for w in ("cat", "apple", "banana")],
                 meta={"beats": [{"word": "cat", "n": 1}, {"word": "apple", "n": 2}, {"word": "banana", "n": 3}]},
                 adult="Clap together: cat, one clap. Ap-ple, two claps. Ba-na-na, three claps. Do it once more with the learner's own name.")
    r = [_heard(L, "review", 0, "h", ["h", "n", "k"], LESSONS["L00-06"].d["blocks"][2]["block_id"], note="Review of L00-06")]
    L.exblock("review", r, "Warm-up", "Remember what you learned before.")
    g = [_pic_q(L, "guided", 1, "rhyme", "cat", ["hat", "sun", "dog"], "hat", b1), _pic_q(L, "guided", 1, "rhyme", "fox", ["bed", "box", "fan"], "box", b1),
         _beats(L, "guided", 2, "robot", b2), _beats(L, "guided", 2, "dog", b2)]
    L.exblock("guided", g, "Guided practice", "Try these together.")
    i = [_pic_q(L, "independent", 1, "rhyme", "sock", ["pig", "sun", "rock"], "rock", b1), _pic_q(L, "independent", 1, "rhyme", "fish", ["dish", "fox", "duck"], "dish", b1),
         _pic_pair(L, "independent", 0, "rhyme", ["fan", "bus", "van"], ["fan", "van"], b1), _pic_pair(L, "independent", 0, "rhyme", ["bell", "hen", "pen"], ["hen", "pen"], b1),
         _beats(L, "independent", 2, "tomato", b2), _beats(L, "independent", 2, "pencil", b2), _beats(L, "independent", 2, "sun", b2)]
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    w = [_copy(L, 3, "hnm", LESSONS["L00-06"].d["blocks"][2]["block_id"], ["Lifting the pencil before the hump", "Two humps for n or one hump for m"])]
    L.exblock("writing", w, "Write the letters", "Copy the letters on paper.")
    a = [_pic_q(L, "assessment", 1, "rhyme", "bug", ["bag", "rug", "bus"], "rug", b1), _pic_q(L, "assessment", 1, "rhyme", "man", ["map", "mud", "pan"], "pan", b1),
         _beats(L, "assessment", 2, "umbrella", b2), _beats(L, "assessment", 2, "rocket", b2)]
    return _finish(L, a, "Four", "3 of 4", "You can hear words that rhyme and count the beats in a word. Next: the first sound in a word.",
                   "If 2 or fewer are correct: play with pairs only (Do cat and hat rhyme? Do cat and dog rhyme?) and clap names of family members.",
                   ["The writing task keeps the hand in practice; it is not about rhyme.", "Pictures of a word can be misread (a rat for a mouse): the learner can hear every word before choosing."])


def l00_09():
    L = Lesson("L00-09", S, "Sound play: the first sound in a word",
               ["Hear the first sound in a spoken word.", "Find words that start with the same sound.", "Find a word that starts with a sound you hear.", "Keep writing the letters s, b and p."],
               ["L00-08"], "Can hear rhyme and count beats in spoken words.",
               "The first sound in a word, by ear and picture. The sounds are not linked to letters yet: that starts in Stage 01.",
               "L00-08: rhyme and beats.")
    L.block("intro", "What you will learn", "Today you will listen for the first sound in a word.", "intro")
    b1 = _picture_words(L, "Words that start the same way", "These words start with the same sound. Tap each picture and listen.", [["sun", "sock", "six"], ["bus", "bed", "bag"]], "teach",
                        "Say the first sound, not the letter name: s-s-sun, not 'ess'. Hold the sound a little, then say the whole word.")
    b2 = _picture_words(L, "First the sound, then the word", "Listen to the first sound. Then listen to the word.", [["dog"], ["pig"], ["rug"]], "worked_example",
                        "Ask: What is the first sound in dog? Say only the sound, short and clean, with no extra vowel after it.",
                        sounds=[a_phoneme(x, f"/{x}/", L.lid) for x in "dpr"])
    r = [_pic_q(L, "review", 0, "rhyme", "pig", ["dig", "pin", "cup"], "dig", LESSONS["L00-08"].d["blocks"][1]["block_id"])]
    L.exblock("review", r, "Warm-up", "Remember what you learned before.")
    g = [_pic_q(L, "guided", 1, "initial", "sun", ["sock", "bed", "pig"], "sock", b1), _pic_q(L, "guided", 1, "initial", "bus", ["fan", "sun", "bag"], "bag", b1),
         _pic_q(L, "guided", [0, 2], "initial", "/p/", ["dog", "pig", "van"], "pig", b2), _pic_q(L, "guided", [0, 2], "initial", "/d/", ["duck", "rat", "fox"], "duck", b2)]
    L.exblock("guided", g, "Guided practice", "Try these together.")
    i = [_pic_q(L, "independent", 1, "initial", "tap", ["hat", "net", "tub"], "tub", b1), _pic_q(L, "independent", 1, "initial", "map", ["net", "mud", "hen"], "mud", b1),
         _pic_q(L, "independent", [0, 2], "initial", "/r/", ["web", "bell", "rug"], "rug", b2), _pic_q(L, "independent", [0, 2], "initial", "/l/", ["log", "web", "jam"], "log", b2),
         _pic_pair(L, "independent", 1, "initial", ["cat", "bus", "cup"], ["cat", "cup"], b1), _pic_pair(L, "independent", 1, "initial", ["dish", "pot", "pan"], ["pot", "pan"], b1)]
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    w = [_copy(L, 3, "sbp", LESSONS["L00-06"].d["blocks"][2]["block_id"], ["b written as d", "p does not go under the line"])]
    L.exblock("writing", w, "Write the letters", "Copy the letters on paper.")
    a = [_pic_q(L, "assessment", 1, "initial", "bed", ["pan", "bell", "dish"], "bell", b1), _pic_q(L, "assessment", 1, "initial", "hen", ["hat", "net", "bug"], "hat", b1),
         _pic_q(L, "assessment", [0, 2], "initial", "/s/", ["fish", "sock", "tin"], "sock", b2), _pic_q(L, "assessment", [0, 2], "initial", "/t/", ["pin", "dog", "tap"], "tap", b2)]
    return _finish(L, a, "Four", "3 of 4", "You can hear the first sound in a word. Next: a check of everything in this stage.",
                   "If 2 or fewer are correct: use the learner's own name and things in the room. Say the first sound, hold it, and let the learner finish the word.",
                   ["The writing task keeps the hand in practice; it is not about first sounds."])


# ---------------------------------------------------------------- L00-10: consolidation and checkpoint
def _spot(L, phase, obj, layout, places, answer, why, remed):
    return L.sc(phase, obj, "Tap a place on the page.", "Where do you start reading? Tap the place." if len(layout) == 1 else "You finished the top line. Where do you go next? Tap the place.",
                list(places), answer, why, skill("print.concepts"), text=[], remed=remed, interaction="tap_spot", hint="Reading starts on the left side. Which side is left?",
                extra={"x_layout": layout, "x_spots": [{"option": f"o{n + 1}", "line": v[0], "at": v[1]} for n, v in enumerate(places.values())]})


def l00_10():
    L = Lesson("L00-10", S, "Stage 00 review and checkpoint",
               ["Show where to start reading and which way to go.", "Tell a letter, a word and a sentence apart.",
                "Name letters, match capital and small letters, and put letters in order.",
                "Hear rhyme, beats and first sounds.", "Write the small letters needed for the first reading lesson: s, a, t, p."],
               ["L00-09"], "All of Stage 00.", "Nothing new: this lesson brings Stage 00 together.", "L00-01 to L00-09.")
    p = LESSONS
    nb = lambda lid, n: p[lid].d["blocks"][n]["block_id"]
    L.block("intro", "What you will learn", "Today you will show everything you know about print, letters and sounds.", "intro")
    lines = [["The", "cat", "sat"], ["on", "a", "mat."]]
    b1 = L.block("explanation", "All the letters", "Point to a letter and say its name. Then tap it to check.", "teach", view="letter_names",
                 meta={"letters": [c.lower() for c in CAP], "ordered": True}, assets=_letter_audio(L, CAP), adult="Go in order first. Then point to letters here and there. Note the ones that are slow or wrong and practise only those.")
    b2 = L.block("example", "Touch each word", "Touch each word. Start at the green dot.", "worked_example", examples=[" ".join(x) for x in lines], view="path_try", meta={"layout": lines})
    r = [_heard(L, "review", 2, "b", ["d", "b", "p"], nb("L00-03", 2), "This is the letter b. The line comes first, then the bump."),
         _pic_q(L, "review", 3, "initial", "dog", ["duck", "bag", "pan"], "duck", nb("L00-09", 1))]
    L.exblock("review", r, "Warm-up", "Remember what you learned before.")
    g = [_spot(L, "guided", 0, [["A", "dog", "ran."]], {"At the right": (0, "end"), "At the left": (0, "start"), "In the middle": (0, "middle")}, "At the left", "You start at the left and move to the right.", nb("L00-01", 2)),
         L.sc("guided", 1, "Tap one answer.", "Which one is a sentence?", ["mat", "The cat sat.", "sat"], "The cat sat.", "A sentence starts with a capital letter and ends with a mark.", skill("print.word_sentence"), text=[], remed=nb("L00-02", 1)),
         L.match("guided", 2, "Match each capital letter to its small letter.", "Match.", [(c, c.lower()) for c in "SATP"], "A capital letter and its small letter have the same name.", skill("alphabet.case_matching"), text=[], remed=nb("L00-04", 1)),
         _pic_q(L, "guided", 3, "rhyme", "pan", ["pin", "man", "pot"], "man", nb("L00-08", 1))]
    L.exblock("guided", g, "Guided practice", "Try these together.")
    i = [L.order("independent", 0, "Touch the words in the order you read them.", "Tap the words in reading order.", ["A", "hen", "sat", "in", "a", "box."], "Read the top line from left to right. Then go to the left of the next line.",
                 skill("print.concepts"), text=[], remed=b2, scramble=False, hint="Finish the top line first.", layout=[["A", "hen", "sat"], ["in", "a", "box."]]),
         L.sc("independent", 1, "Tap one answer.", "How many words are in this line?", ["3", "4", "5"], "5", "There are five words. Look for the spaces.", skill("print.word_sentence"), text=[],
              remed=nb("L00-02", 3), target={"kind": "line", "text": "The dog is in bed."}, hint="Point to each word and count."),
         _heard(L, "independent", 2, "t", ["f", "l", "t"], b1), _heard(L, "independent", 2, "u", ["n", "u", "v"], b1),
         L.order("independent", 2, "Put the letters in alphabet order.", "Put them in order.", ["D", "G", "L", "S", "V"], "Earlier letters come first: D, G, L, S, V.", skill("alphabet.order"), text=[], remed=nb("L00-04", 2), hint="Say the alphabet slowly."),
         _beats(L, "independent", 3, "banana", nb("L00-08", 2)),
         _pic_pair(L, "independent", 3, "initial", ["pig", "sun", "pen"], ["pig", "pen"], nb("L00-09", 1))]
    L.exblock("independent", i, "Independent practice", "Now try these by yourself.")
    w = [_copy(L, 4, "satp", nb("L00-04", 3), ["s written the other way round", "a not closed", "t without the short line across", "p does not go under the line"])]
    L.exblock("writing", w, "Write the letters", "Copy the letters on paper.")
    a = [_spot(L, "assessment", 0, [["The", "pig", "sat"], ["in", "the", "mud."]], {"Start of the top line": (0, "start"), "Start of the next line": (1, "start"), "End of the next line": (1, "end")}, "Start of the next line",
               "After the end of a line, go to the left of the next line.", nb("L00-01", 2)),
         L.sc("assessment", 1, "Tap one answer.", "Which one is ONE word?", ["p", "pig", "pig sat"], "pig", "A word is letters together with a space on each side. Pig is one word.", skill("print.word_sentence"), text=[], remed=nb("L00-02", 1)),
         _heard(L, "assessment", 2, "a", ["e", "a", "o"], b1), _heard(L, "assessment", 2, "p", ["p", "q", "b"], b1),
         L.sc("assessment", 2, "Tap one letter.", "Look at this letter. Tap its small form.", ["f", "t", "l"], "t", "The small partner of T is t.", skill("alphabet.case_matching"), text=[], remed=nb("L00-04", 1), target={"kind": "grapheme", "text": "T"}),
         _pic_q(L, "assessment", 3, "rhyme", "rug", ["bug", "rat", "bag"], "bug", nb("L00-08", 1)),
         _beats(L, "assessment", 3, "apple", nb("L00-08", 2)),
         _pic_q(L, "assessment", 3, "initial", "sock", ["fox", "sun", "log"], "sun", nb("L00-09", 1))]
    return _finish(L, a, "Eight", "6 of 8", "You know how print works, you know the letters, and you can hear sounds in words. Next, in Stage 01: the sounds the letters make, and reading your first words.",
                   "Go back to the lesson named in each wrong exercise. A learner who is slow on a few letter names can start Stage 01 and keep practising those names.",
                   [HAND, "The exit criteria of Stage 00 ask for all 26 letters in random order: this lesson checks only a sample. The adult note in 'All the letters' covers the rest."])


def build():
    build_rubrics()
    return alphabet.build() + [l00_01(), l00_02(), l00_03(), l00_04(), l00_05(), l00_06(), l00_08(), l00_09(), l00_10()]
