"""Authoring data: GPC progression, tricky words, punctuation, lexicon.

STATUS: DRAFT / PROPOSAL. Authored by Claude under PO AUTHORIZATION (see
docs/decisions/DR-001). Nothing here is approved by a literacy expert.
The GPC order is an AUTHORING RECOMMENDATION modelled on common systematic
synthetic phonics practice; it is not copied from any one programme.
"""

LESSON_ORDER = [
    "L00-11", "L00-12", "L00-13", "L00-14",   # the alphabet comes first (DR-003); new ids, so the older lessons keep theirs
    "L00-01", "L00-02", "L00-03", "L00-04", "L00-05", "L00-06", "L00-08", "L00-09", "L00-10",   # L00-07 (capital letters) waits for the handwriting-style decision
    "L01-01", "L01-02", "L01-03", "L01-04", "L01-05", "L01-06", "L01-07", "L01-08",
    "L02-01", "L02-02",
]
ORD = {lid: i for i, lid in enumerate(LESSON_ORDER)}

# grapheme, phoneme (en-US, IPA), introduced_in, kind, keyword, mouth cue, flags
# flags: final_only / not_initial / initial_only (position constraints)
_G = [
    ("s", "/s/", "L01-01", "single", "sat", "Teeth close together, tongue behind the top teeth, air hisses. No voice. Can be held: ssss.", {}),
    ("a", "/æ/", "L01-01", "single", "at", "Mouth open wide, jaw drops, tongue low. Short vowel.", {}),
    ("t", "/t/", "L01-01", "single", "tap", "Tongue tip taps behind the top teeth, small puff of air. No voice. Clip it: no 'tuh'.", {}),
    ("p", "/p/", "L01-01", "single", "pat", "Lips together, pop them open with a puff of air. No voice. Clip it: no 'puh'.", {}),
    ("i", "/ɪ/", "L01-02", "single", "sit", "Mouth slightly open, tongue high and forward, relaxed. Short vowel.", {}),
    ("n", "/n/", "L01-02", "single", "nap", "Tongue tip behind the top teeth, voice comes out through the nose. Can be held.", {}),
    ("m", "/m/", "L01-02", "single", "map", "Lips closed, hum through the nose. Can be held.", {}),
    ("d", "/d/", "L01-02", "single", "dad", "Tongue tip behind the top teeth, voiced tap. Clip it: no 'duh'.", {}),
    ("g", "/ɡ/", "L01-03", "single", "got", "Back of the tongue lifts to the roof of the mouth, voiced pop. Clip it.", {}),
    ("o", "/ɑ/", "L01-03", "single", "on", "Mouth open, tongue low and back, lips relaxed (not rounded). Short vowel; accent variants such as [ɔ] in dog/log/fog are accepted.", {}),
    ("c", "/k/", "L01-03", "single", "cat", "Back of the tongue lifts to the roof of the mouth, no voice, puff of air. Clip it.", {}),
    ("k", "/k/", "L01-03", "single", "kid", "Same sound as c. Clip it.", {}),
    ("e", "/ɛ/", "L01-04", "single", "pen", "Mouth half open, tongue mid-front. Short vowel.", {}),
    ("u", "/ʌ/", "L01-04", "single", "sun", "Mouth relaxed and half open, tongue central. Short vowel.", {}),
    ("r", "/r/", "L01-04", "single", "run", "Tongue pulled back and bunched, lips slightly rounded, voiced. Can be held.", {}),
    ("h", "/h/", "L01-04", "single", "hat", "Mouth open, breathe out softly like fogging a mirror. No voice.", {}),
    ("b", "/b/", "L01-05", "single", "bat", "Lips together, voiced pop. Clip it.", {}),
    ("f", "/f/", "L01-05", "single", "fan", "Top teeth rest on the bottom lip, blow air. No voice. Can be held.", {}),
    ("l", "/l/", "L01-05", "single", "lap", "Tongue tip behind the top teeth, voice flows around the sides. Can be held.", {}),
    ("j", "/dʒ/", "L01-05", "single", "jam", "Tongue touches the roof then releases, lips slightly rounded, voiced. Clip it.", {}),
    ("v", "/v/", "L01-06", "single", "van", "Top teeth on the bottom lip, voice on (feel the buzz). Can be held.", {}),
    ("w", "/w/", "L01-06", "single", "wet", "Lips rounded, then open quickly. Voiced.", {}),
    ("y", "/j/", "L01-06", "single", "yes", "Tongue high and close to the roof, voiced, glides into the vowel. Used at the start of a word here.", {"initial_only": True}),
    ("z", "/z/", "L01-06", "single", "zip", "Like /s/ but with the voice on: teeth together, buzz. Can be held.", {}),
    ("x", "/ks/", "L01-06", "single", "six", "One letter, two sounds: /k/ then /s/ together. Used at the end of a word here.", {"final_only": True}),
    ("s", "/z/", "L01-07", "single", "is", "Second sound for the letter s: /z/ (voice on). Used at the end of a word here.", {"final_only": True}),
    ("sh", "/ʃ/", "L02-01", "digraph", "ship", "Lips pushed forward, teeth close, air flows. No voice. Can be held: shhh.", {"two_letters_one_sound": True}),
    ("ch", "/tʃ/", "L02-01", "digraph", "chip", "Tongue touches the roof then releases with a hiss: /t/ + /ʃ/ said as one quick sound. No voice. Clip it.", {"two_letters_one_sound": True}),
    ("ck", "/k/", "L02-02", "digraph", "back", "Same sound as c and k. Used right after a short vowel at the end of a word.", {"not_initial": True}),
    ("ff", "/f/", "L02-02", "digraph", "off", "Same sound as f. Doubled letter, one sound, at the end of a short word.", {"not_initial": True}),
    ("ll", "/l/", "L02-02", "digraph", "bell", "Same sound as l. Doubled letter, one sound, at the end of a short word.", {"not_initial": True}),
    ("ss", "/s/", "L02-02", "digraph", "miss", "Same sound as s. Doubled letter, one sound, at the end of a short word.", {"not_initial": True}),
    ("zz", "/z/", "L02-02", "digraph", "buzz", "Same sound as z. Doubled letter, one sound, at the end of a short word.", {"not_initial": True}),
]
GPCS = [
    {"grapheme": g, "phoneme": p, "introduced_in": l, "kind": k, "keyword": kw,
     "mouth_cue": m, "flags": f}
    for (g, p, l, k, kw, m, f) in _G
]

# Tricky (exception) words: whole-word memorisation of the irregular part.
# word: (taught_in, ipa, irregular_part_note)
TRICKY = {
    "a":   ("L01-02", "/ə/", "The letter a says /ə/ (a weak 'uh') when it is a word by itself."),
    "I":   ("L01-03", "/aɪ/", "The letter i says its name /aɪ/ when it is a word by itself."),
    "the": ("L01-03", "/ðə/", "th and e are not taught yet as a code; learn the whole word."),
    "to":  ("L01-04", "/tuː/", "o says /uː/ here; learn the whole word."),
    "no":  ("L01-05", "/noʊ/", "o says its name /oʊ/; learn the whole word."),
    "go":  ("L01-05", "/ɡoʊ/", "o says its name /oʊ/; learn the whole word."),
    "he":  ("L01-06", "/hiː/", "e says its name /iː/; learn the whole word."),
    "we":  ("L01-06", "/wiː/", "e says its name /iː/; learn the whole word."),
    "me":  ("L01-06", "/miː/", "e says its name /iː/; learn the whole word."),
    "be":  ("L01-06", "/biː/", "e says its name /iː/; learn the whole word."),
    "was": ("L01-07", "/wʌz/", "a says /ʌ/ and s says /z/ here; learn the whole word."),
    "she": ("L02-01", "/ʃiː/", "sh is taught, but e says its name /iː/; learn the whole word."),
}

# Words the learner only HEARS (Stage 00 sound play). They are never printed for reading, so they are not in the decodable lexicon.
# word: (pronunciation, beats)
ORAL = {
    "apple": ("/ˈæpəl/", 2), "robot": ("/ˈroʊbɑt/", 2), "pencil": ("/ˈpɛnsəl/", 2), "rocket": ("/ˈrɑkət/", 2),
    "banana": ("/bəˈnænə/", 3), "umbrella": ("/əmˈbrɛlə/", 3), "tomato": ("/təˈmeɪtoʊ/", 3),
}

PUNCT = {  # mark: taught_in
    ".": "L00-02", "?": "L00-02", "!": "L00-02", ",": "L01-05",
}

# Words of the decodable lexicon: segmentation with '.', optional ':phoneme'
# override for graphemes with more than one taught sound (only s: /s/ vs /z/).
# Plain words are written as letters; digraphs are given explicitly.
def _seg(word, digraphs=("sh", "ch", "ck", "ff", "ll", "ss", "zz")):
    out, i = [], 0
    while i < len(word):
        if word[i:i + 2] in digraphs:
            out.append(word[i:i + 2]); i += 2
        else:
            out.append(word[i]); i += 1
    return out

# word -> explicit segmentation string, only where not derivable
# (the default segmentation treats sh/ch/ck/ff/ll/ss/zz as digraphs and every
# other letter as a single grapheme with its first-taught sound).
SPECIAL_SEG = {
    # s read /z/ at the end of the word
    "is": "i.s:/z/", "his": "h.i.s:/z/", "has": "h.a.s:/z/", "as": "a.s:/z/", "us": "u.s",
    "bus": "b.u.s", "gas": "g.a.s", "yes": "y.e.s",
}

NAMES = ["Sam", "Pam", "Pat", "Tim", "Dan", "Nat", "Tom", "Ted", "Rex", "Jen", "Jim", "Wes", "Zed",
         "Chad", "Ben", "Jack", "Jess"]

WORDS = """
at an in it on up us as is his has and mom
sat pat tap sap map nap man mat pan tan pad mad dad sad tag gap gas can cap cat had hat ham ran rat rag rap bat bad bag
fan fat lap lad lag jam jab van wag wax yam yap zap tax fax lab cab
sit sip tip pit pin tin nip dip did dig big bin bit fin fit fig rib rip rim him hid hit hip lid lip lit jig win wig zip six mix fix
kid kit kin pig dim rid bib din
pot top pop mop hop hot dot got cot cod cog dog log fog jog job jot lot not rod rob rot box fox bog pod nod sob cob cop
pen ten hen men den net pet set let get red bed beg leg peg web wet yes yet vet jet fed keg
sun run bun fun gun nut cut hut but bus bug hug mug rug tug dug jug cub rub tub sub pup cup mud bud hum gum sum
ship shop shed shut shot shin dish fish wish rush mash cash dash bash hush
chip chop chin chat chum much such rich chap
back deck kick lock duck sock pick neck rock sick tick pack dock luck tock
off huff puff cuff
bell hill doll pill fill mill will tell well dull gull hull yell sell fell shell
miss mess kiss boss moss toss hiss loss mass pass fuss less
buzz fizz jazz
""".split()
