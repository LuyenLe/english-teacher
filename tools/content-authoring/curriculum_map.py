"""Curriculum map for Stage 00-07 (single source for LITERACY_CURRICULUM_MAP.md and
STAGE_00_07_LEARNING_OUTCOMES.md).

LABELS used throughout:
  SPEC            = stated in English Teacher MVP Specification v1.0 (verbatim or near-verbatim)
  PO AUTHORIZATION= given by the Product Owner in the authoring mission (see DR-001)
  PROPOSAL        = Claude's authoring recommendation; needs expert review
  ASSUMPTION      = unverified; marked where it matters
Everything below the one-line Spec description of each stage is PROPOSAL.
"""
from lib import CURRICULUM_VERSION, AUTHORING_NOTE
from adult_vi import vi

SPEC_DESC = {  # Spec v1.0 section 2, verbatim
    "S00": "print awareness và nền tảng bảng chữ cái.",
    "S01": "phonics cơ bản và giải mã CVC.",
    "S02": "digraphs và consonant blends.",
    "S03": "long vowels, silent-e và vowel teams.",
    "S04": "r-controlled vowels, diphthongs và syllables.",
    "S05": "spelling patterns, irregular words và morphology.",
    "S06": "reading fluency, vocabulary và comprehension.",
    "S07": "independent writing, organization và editing.",
}
TITLE_EN = {  # PROPOSAL: English working titles translated from the Spec descriptions
    "S00": "Print awareness and alphabet foundations", "S01": "Basic phonics and CVC decoding",
    "S02": "Digraphs and consonant blends", "S03": "Long vowels, silent-e and vowel teams",
    "S04": "R-controlled vowels, diphthongs and syllables", "S05": "Spelling patterns, irregular words and morphology",
    "S06": "Reading fluency, vocabulary and comprehension", "S07": "Independent writing, organization and editing",
}

DOMAINS = [
    ("A", "Print awareness"), ("B", "Phonological and phonemic awareness"), ("C", "Phonics and decoding"),
    ("D", "Word recognition and spelling"), ("E", "Reading fluency"), ("F", "Reading comprehension"), ("G", "Writing development"),
]
# introduce / develop / consolidate / maintain / - (not a focus)
EMPHASIS = {
    "A": ["develop", "consolidate", "maintain", "-", "-", "-", "-", "-"],
    "B": ["introduce", "develop", "consolidate", "maintain", "maintain", "-", "-", "-"],
    "C": ["-", "introduce", "develop", "develop", "develop", "consolidate", "maintain", "-"],
    "D": ["-", "introduce", "develop", "develop", "develop", "develop (spelling, morphology)", "maintain", "maintain"],
    "E": ["-", "introduce (accuracy)", "develop (accuracy)", "develop (automaticity)", "develop (automaticity)", "develop", "develop (phrasing, prosody)", "-"],
    "F": ["-", "introduce (literal)", "develop (literal, sequencing)", "develop", "develop", "develop", "main focus", "maintain"],
    "G": ["introduce (letter formation)", "develop (spelling, dictated sentences)", "develop (sentences, punctuation)", "develop", "develop", "develop (spelling in writing)", "maintain", "main focus (paragraphs, independent writing)"],
}


def P(lid, title, focus, authored=False):
    return {"lesson_id": lid, "title": title, "focus": focus,
            "status": "AUTHORED_DRAFT" if authored else "PLANNED_NOT_AUTHORED"}


STAGES = [
    {"stage_id": "S00", "planned_prerequisites": [],
     "outcomes": [
         "Distinguish print from pictures and know the direction of reading (left to right, top to bottom, return sweep).",
         "Distinguish a letter, a word and a sentence; recognise . ? ! as sentence-end marks and the capital letter at the start.",
         "Name all 26 letters in capital and lower case and put them in alphabet order.",
         "Hear and play with spoken words: rhyme, syllables, first sounds (audio-dependent).",
         "Make the pre-writing strokes and form lower-case letters in groups with the same starting movement."],
     "prerequisite_knowledge": ["None assumed. The learner can look at a screen/page and tap, click or point."],
     "skills": ["visual tracking left to right", "letter recognition", "letter-name recall", "fine-motor control for strokes"],
     "teaching_sequence": "Letter names A-Z in small groups -> print concepts -> letter/word/sentence -> capital and small pairs -> alphabet order -> pre-writing strokes -> lower-case formation by movement family -> oral sound play.",
     "knowledge_introduced": ["print concepts", "letter names A-Z", "capital/lower-case pairs", "alphabet order", "pre-writing strokes", "formation of lower-case letters"],
     "knowledge_mastered_before": [],
     "assessment_criteria": ["Shows reading direction and return sweep on a line of print", "Names letters shown in random order", "Matches capital and lower-case pairs", "Forms letters with correct start point and direction"],
     "exit_criteria": ["Can show where to start reading and which way to go (observed).", "Can name the letters (capital and lower case) shown in random order [threshold: PO decision].", "Can write the lower-case letters needed in Stage 01 with the correct stroke start [threshold: PO decision]."],
     "relation_to_next": "Stage 01 uses letter shapes and names, left-to-right tracking (blending) and pencil control (letter formation with sounds).",
     "lessons": [
         P("L00-11", "The alphabet: read A to G", "letter names A-G, three or four at a time; copy c a", True),
         P("L00-12", "The alphabet: read H to N", "letter names H-N; copy l i", True),
         P("L00-13", "The alphabet: read O to U", "letter names O-U; copy o t", True),
         P("L00-14", "The alphabet: read V to Z", "letter names V-Z, then all 26 in and out of order; copy v z", True),
         P("L00-01", "Print: pictures, words, and where to start", "print concepts, direction, return sweep", True),
         P("L00-02", "Letters, words and sentences", "letter/word/sentence, end marks, counting words, pre-writing strokes", True),
         P("L00-03", "Capital and small letters: A to M", "names, case matching, b/d, copy a b c d", True),
         P("L00-04", "Capital and small letters: N to Z, and alphabet order", "names, case matching, alphabet order, copy s t p n", True),
         P("L00-05", "Lower-case formation: round letters", "formation family c o a d g q e", True),
         P("L00-06", "Lower-case formation: line, hump and slant letters", "formation families l t i j u y / h b n m r p k / v w x z", True),
         P("L00-07", "Capital-letter formation", "capital letters (style decision needed)"),
         P("L00-08", "Sound play 1: rhyme and syllables (oral)", "phonological awareness; needs audio", True),
         P("L00-09", "Sound play 2: first sounds (oral)", "phonemic awareness: isolating the first sound; needs audio", True),
         P("L00-10", "Stage 00 consolidation and checkpoint", "review of all Stage 00 outcomes", True)]},
    {"stage_id": "S01", "planned_prerequisites": ["S00"],
     "outcomes": [
         "Say the single sound for each of 25 letters (all except q) and the second sound /z/ for s at the end of a word.",
         "Blend sounds left to right to read VC and CVC words accurately.",
         "Segment spoken VC/CVC words into sounds and spell them with the taught letters.",
         "Read the tricky words taught in this stage by sight: a, I, the, to, no, go, he, we, me, be, was.",
         "Read decodable sentences and short passages built only from taught codes and tricky words, and answer literal questions.",
         "Write dictated CVC words and short sentences with a capital letter, spaces and an end mark; form lower-case letters legibly."],
     "prerequisite_knowledge": ["Stage 00 exit criteria: letter shapes/names, left-to-right tracking, basic pencil control."],
     "skills": ["blending", "segmenting", "grapheme-phoneme recall", "tricky-word recognition", "decoding accuracy", "dictation"],
     "teaching_sequence": "Letter-sounds in groups of 4-5 (s a t p / i n m d / g o c k / e u r h / b f l j / v w y z x) -> blend sound by sound -> join vowel + ending, then first sound + ending -> read new words alone -> segment -> read decodable text -> spell -> sentence writing. s=/z/ taught last.",
     "knowledge_introduced": ["25 single-letter GPCs", "s as /z/", "11 tricky words", "comma", "sentence dictation"],
     "knowledge_mastered_before": ["Stage 00 outcomes"],
     "assessment_criteria": ["Sound-letter recall (both directions)", "Accuracy reading CVC words and pseudo-free decodable sentences", "Spelling CVC words by encoding", "Dictated sentence conventions"],
     "exit_criteria": ["Can read a Stage 01 decodable passage of about 50-70 words with accuracy at a level set by the PO [threshold: PO decision].", "Can spell dictated CVC words and a 4-word sentence [threshold: PO decision]."],
     "relation_to_next": "Stage 02 builds on single-letter codes: two letters for one sound (digraphs) and adjacent consonants (blends), reading longer words.",
     "lessons": [
         P("L01-01", "First sounds: s, a, t, p", "s a t p; blending VC/CVC", True),
         P("L01-02", "More sounds: i, n, m, d", "i n m d; tricky word a", True),
         P("L01-03", "More sounds: g, o, c, k", "g o c k; tricky words I, the", True),
         P("L01-04", "More sounds: e, u, r, h", "e u r h; tricky word to", True),
         P("L01-05", "More sounds: b, f, l, j", "b f l j; tricky words no, go; comma", True),
         P("L01-06", "More sounds: v, w, y, z, x", "v w y z x; tricky words he we me be", True),
         P("L01-07", "s can say /z/; reading sentences and a story", "s=/z/; tricky word was; Stage 01 checkpoint", True),
         P("L01-08", "Stage 01 consolidation and exit assessment", "mixed reading/spelling review; fluency checks; exit assessment", True)]},
    {"stage_id": "S02", "planned_prerequisites": ["S01"],
     "outcomes": [
         "Read and spell words with the digraphs sh, ch, th, ck, ff, ll, ss, zz, qu, ng, nk.",
         "Read and spell words with adjacent consonants (blends) at the start and end of words (CCVC, CVCC, CCVCC).",
         "Read decodable passages of about 80-120 words with accuracy and answer literal and sequencing questions.",
         "Write dictated words and sentences that use digraphs and blends, with correct end marks and capitals."],
     "prerequisite_knowledge": ["All Stage 01 codes and tricky words."],
     "skills": ["recognising two-letter codes as one sound", "blending 4-5 sounds", "segmenting with digraphs/blends", "reading sentences fluently"],
     "teaching_sequence": "Digraphs one pair at a time with CVC words -> final consonant patterns -> blends in CVCC then CCVC words -> longer words -> passages.",
     "knowledge_introduced": ["digraphs", "consonant blends", "plural -s as /s/ and /z/ (to be confirmed in Stage 05 morphology)"],
     "knowledge_mastered_before": ["S01 codes"],
     "assessment_criteria": ["Digraph recognition (read and spell)", "Blend reading accuracy", "Passage accuracy and literal comprehension"],
     "exit_criteria": ["Can read and spell Stage 02 decodable words [threshold: PO decision]."],
     "relation_to_next": "Stage 03 teaches that one sound can be written several ways: long vowels with silent-e and vowel teams.",
     "lessons": [
         P("L02-01", "Two letters, one sound: sh and ch", "sh ch; tricky word she", True),
         P("L02-02", "Double letters at the end: ck, ff, ll, ss, zz", "ck ff ll ss zz", True),
         P("L02-03", "th (two sounds)", "th /θ/ /ð/; 'the' becomes decodable-by-pattern"),
         P("L02-04", "qu, ng, nk", "qu /kw/, ng /ŋ/, nk /ŋk/"),
         P("L02-05", "Final blends", "nd nt mp st ft lt sk ..."),
         P("L02-06", "Initial blends: l-blends", "bl cl fl gl pl sl"),
         P("L02-07", "Initial blends: r-blends", "br cr dr fr gr pr tr"),
         P("L02-08", "Initial blends: s-blends", "sc sk sm sn sp st sw"),
         P("L02-09", "Three-consonant blends", "spl str spr scr"),
         P("L02-10", "Digraphs and blends in longer words and sentences", "mixed practice"),
         P("L02-11", "Stage 02 consolidation and exit assessment", "review; exit assessment")]},
    {"stage_id": "S03", "planned_prerequisites": ["S02"],
     "outcomes": [
         "Read and spell long-vowel words with split digraphs (a_e, i_e, o_e, u_e, e_e).",
         "Read and spell common vowel teams (ai, ay, ee, ea, igh, oa, ow, oo, ew, ue) and know that one sound can have several spellings.",
         "Read open syllables and y as a vowel (for example he, go, my).",
         "Read passages of about 120-200 words and answer literal and simple inferential questions."],
     "prerequisite_knowledge": ["Stage 02 codes; reading CVCC/CCVC words."],
     "skills": ["recognising vowel-pattern choices", "choosing between spellings with guidance", "reading longer connected text"],
     "teaching_sequence": "Split digraphs one at a time -> vowel teams grouped by sound -> alternative spellings and choosing between them -> tricky words.",
     "knowledge_introduced": ["long vowel spellings", "alternative spellings for one sound"],
     "knowledge_mastered_before": ["S01-S02 codes"],
     "assessment_criteria": ["Reading words with each vowel pattern", "Spelling choice with feedback", "Passage accuracy"],
     "exit_criteria": ["Can read and spell Stage 03 decodable words [threshold: PO decision]."],
     "relation_to_next": "Stage 04 continues with vowel sounds changed by r, diphthongs and the idea of syllables for longer words.",
     "lessons": [P("L03-01", "Split digraph a_e", "a_e /eɪ/"), P("L03-02", "Split digraphs i_e and o_e", "i_e o_e"),
                 P("L03-03", "Split digraphs u_e and e_e", "u_e e_e"), P("L03-04", "ai and ay", "ai ay"),
                 P("L03-05", "ee and ea", "ee ea"), P("L03-06", "igh, ie, y as /aɪ/", "igh ie y"),
                 P("L03-07", "oa, ow, oe", "oa ow oe"), P("L03-08", "oo (two sounds), ew, ue", "oo ew ue"),
                 P("L03-09", "Open syllables and y as a vowel", "he go my"), P("L03-10", "Choosing between spellings", "mixed practice"),
                 P("L03-11", "Tricky words for Stage 03", "irregular words with long vowels"), P("L03-12", "Stage 03 consolidation and exit assessment", "review; exit")]},
    {"stage_id": "S04", "planned_prerequisites": ["S03"],
     "outcomes": [
         "Read and spell words with r-controlled vowels (ar, or, er/ir/ur, air, ear) and diphthongs (oi/oy, ou/ow, au/aw).",
         "Name and use syllable types (closed, open, silent-e, vowel team, r-controlled, consonant-le) to read two- and three-syllable words.",
         "Read passages of about 200-300 words with growing accuracy and ease.",
         "Write words with these patterns in dictated sentences."],
     "prerequisite_knowledge": ["Stage 03 codes."],
     "skills": ["syllable division", "decoding multisyllabic words", "choosing spelling by position in word"],
     "teaching_sequence": "r-controlled vowels -> diphthongs -> syllable types -> dividing words -> multisyllable reading and spelling.",
     "knowledge_introduced": ["r-controlled vowels", "diphthongs", "syllables and syllable types"],
     "knowledge_mastered_before": ["S01-S03 codes"],
     "assessment_criteria": ["Pattern reading and spelling", "Syllable division", "Multisyllable word reading"],
     "exit_criteria": ["Can read and spell Stage 04 words including two-syllable words [threshold: PO decision]."],
     "relation_to_next": "Stage 05 turns to spelling patterns, irregular words and word parts (morphology).",
     "lessons": [P("L04-01", "ar and or", "ar or"), P("L04-02", "er, ir, ur", "er ir ur"), P("L04-03", "air, are, ear", "air are ear"),
                 P("L04-04", "oi and oy", "oi oy"), P("L04-05", "ou and ow", "ou ow"), P("L04-06", "au and aw", "au aw"),
                 P("L04-07", "Syllables: closed and open", "syllable types 1"), P("L04-08", "Syllables: silent-e, vowel team", "syllable types 2"),
                 P("L04-09", "Syllables: r-controlled and consonant-le", "syllable types 3"), P("L04-10", "Reading two-syllable words", "division and blending"),
                 P("L04-11", "Spelling two-syllable words", "encoding syllables"), P("L04-12", "Stage 04 consolidation and exit assessment", "review; exit")]},
    {"stage_id": "S05", "planned_prerequisites": ["S04"],
     "outcomes": [
         "Spell using common patterns: doubling, soft c and g, tch/dge, kn/wr/gn, ph, wh.",
         "Read and spell inflections and common prefixes/suffixes (-s, -es, -ed, -ing, -er, -est, -ful, -less, -ly, un-, re-).",
         "Read and spell high-frequency irregular words and contractions.",
         "Use word parts to read and understand new words."],
     "prerequisite_knowledge": ["Stage 04 codes and syllable knowledge."],
     "skills": ["applying spelling rules", "morphological analysis", "remembering irregular spellings"],
     "teaching_sequence": "Spelling patterns by position -> inflectional endings -> prefixes/suffixes -> contractions -> irregular words.",
     "knowledge_introduced": ["spelling rules", "morphemes", "irregular high-frequency words"],
     "knowledge_mastered_before": ["S01-S04 codes"],
     "assessment_criteria": ["Spelling with patterns", "Word-part analysis", "Irregular word recall"],
     "exit_criteria": ["Can read and spell Stage 05 words and word parts [threshold: PO decision]."],
     "relation_to_next": "Stage 06 moves from word-level work to reading connected text with fluency, vocabulary and comprehension.",
     "lessons": [P("L05-01", "Doubling rule", "bigger, running"), P("L05-02", "Plurals -s and -es", "cats, boxes"), P("L05-03", "Endings -ed and -ing", "inflections"),
                 P("L05-04", "Soft c and soft g", "ce ci cy ge gi gy"), P("L05-05", "tch and dge", "patterns after short vowels"),
                 P("L05-06", "kn, wr, gn", "silent letters"), P("L05-07", "ph and wh", "ph wh"), P("L05-08", "Homophones", "meaning and spelling"),
                 P("L05-09", "Contractions", "apostrophes"), P("L05-10", "Prefixes", "un- re- dis-"), P("L05-11", "Suffixes 1", "-ful -less -ly"),
                 P("L05-12", "Suffixes 2", "-er -est -ment -ness"), P("L05-13", "Irregular high-frequency words", "sets of words by pattern"),
                 P("L05-14", "Stage 05 consolidation and exit assessment", "review; exit")]},
    {"stage_id": "S06", "planned_prerequisites": ["S05"],
     "outcomes": [
         "Read grade-appropriate passages accurately, at a comfortable pace and with phrasing that follows punctuation (prosody).",
         "Work out the meaning of unknown words from context and word parts; use words in new contexts.",
         "Answer literal, sequencing, main-idea and inference questions about narrative and information texts.",
         "Summarise a text in a few sentences."],
     "prerequisite_knowledge": ["Stage 05 decoding and spelling."],
     "skills": ["fluency (accuracy, rate, prosody)", "vocabulary in context", "comprehension strategies"],
     "teaching_sequence": "Phrasing and punctuation -> vocabulary in context -> narrative comprehension -> information text features -> main idea/inference -> summary.",
     "knowledge_introduced": ["text types", "comprehension strategies", "fluency routines"],
     "knowledge_mastered_before": ["S01-S05 decoding"],
     "assessment_criteria": ["Passage accuracy and phrasing", "Vocabulary items", "Comprehension question types"],
     "exit_criteria": ["Can read and understand a Stage 06 level text and summarise it [threshold: PO decision]."],
     "relation_to_next": "Stage 07 uses reading models to write independently: organisation, drafting and editing.",
     "lessons": [P("L06-01", "Reading with phrasing", "punctuation and phrases"), P("L06-02", "Reading with expression", "prosody"),
                 P("L06-03", "Words in context 1", "context clues"), P("L06-04", "Words in context 2", "word parts"), P("L06-05", "Words in context 3", "multiple meanings"),
                 P("L06-06", "Narrative: characters, setting, events", "literal comprehension"), P("L06-07", "Narrative: sequence and cause", "sequencing"),
                 P("L06-08", "Information text: features", "headings, captions"), P("L06-09", "Information text: main idea", "main idea and details"),
                 P("L06-10", "Inference", "reading between the lines"), P("L06-11", "Summarising", "retelling the main points"),
                 P("L06-12", "Stage 06 consolidation and exit assessment", "review; exit")]},
    {"stage_id": "S07", "planned_prerequisites": ["S06"],
     "outcomes": [
         "Write complete, expanded sentences with correct capitalisation and punctuation.",
         "Organise a paragraph: topic sentence, supporting details, closing sentence.",
         "Plan, draft, revise and edit a short piece (narrative, information or opinion).",
         "Check and correct spelling, punctuation and grammar in own writing."],
     "prerequisite_knowledge": ["Stage 06 outcomes; Stage 05 spelling."],
     "skills": ["sentence composition", "planning", "organisation", "revising", "editing"],
     "teaching_sequence": "Sentences -> expansion -> paragraph -> planning and drafting -> revising -> editing -> independent piece.",
     "knowledge_introduced": ["paragraph structure", "writing process", "editing checklist"],
     "knowledge_mastered_before": ["S01-S06"],
     "assessment_criteria": ["Rubric per text type: organisation, sentence quality, conventions"],
     "exit_criteria": ["Can write and edit a short independent piece scored with the Stage 07 rubric [threshold: PO decision]."],
     "relation_to_next": "End of the MVP pathway.",
     "lessons": [P("L07-01", "Writing a complete sentence", "capital, subject, verb, end mark"), P("L07-02", "Expanding sentences", "adding detail"),
                 P("L07-03", "Joining sentences", "and, but, because"), P("L07-04", "The paragraph", "topic sentence, details, closing"),
                 P("L07-05", "Planning", "plan before writing"), P("L07-06", "Writing a narrative", "beginning, middle, end"),
                 P("L07-07", "Writing information", "facts and organisation"), P("L07-08", "Writing an opinion", "opinion and reasons"),
                 P("L07-09", "Revising", "improving ideas and order"), P("L07-10", "Editing", "conventions checklist"),
                 P("L07-11", "Handwriting/typing fluency", "legible, efficient writing (input mode is a PO decision)"),
                 P("L07-12", "Independent writing capstone", "plan-draft-revise-edit a full piece")]},
]

PLANNED_GPC = {
    "note": "OUTLINE ONLY (PROPOSAL). Not authored, not validated. Codes and order need expert review before any lesson is written.",
    "S02": ["th /θ/ and /ð/", "qu /kw/", "ng /ŋ/", "nk /ŋk/", "adjacent consonant blends (no new codes)"],
    "S03": ["a_e /eɪ/", "i_e /aɪ/", "o_e /oʊ/", "u_e /uː/ /juː/", "e_e /iː/", "ai ay /eɪ/", "ee ea /iː/", "igh ie y /aɪ/", "oa ow oe /oʊ/", "oo /uː/ /ʊ/", "ew ue /uː/ /juː/"],
    "S04": ["ar /ɑr/", "or /ɔr/", "er ir ur /ɜr/", "air are /ɛr/", "ear /ɪr/", "oi oy /ɔɪ/", "ou ow /aʊ/", "au aw /ɔ/"],
    "S05": ["soft c /s/ and soft g /dʒ/", "tch /tʃ/", "dge /dʒ/", "kn /n/", "wr /r/", "gn /n/", "ph /f/", "wh /w/"],
}


def stage_entities(lessons):
    out = []
    for i, s in enumerate(STAGES):
        sid = s["stage_id"]
        authored = [L.lid for L in lessons if L.stage_id == sid]
        out.append({
            "stage_id": sid, "title": f"Stage {sid[1:]}", "order": i,
            "description": TITLE_EN[sid], "status": "draft", "curriculum_version": CURRICULUM_VERSION,
            "prerequisites": s["planned_prerequisites"],
            "x_spec_description": SPEC_DESC[sid],
            "x_origin": "Stage identity and description from Spec v1.0 section 2; English description is a PROPOSAL (translation).",
            "x_prerequisite_enforcement": "recommended only; Spec section 14 defaults to open stages, no hard locking",
            "x_description_vi": vi(TITLE_EN[sid]),
            **{f"x_{k}": [{"en": t, "vi": vi(t)} for t in s[k]] for k in ("outcomes", "skills", "exit_criteria")},
            "x_planned_lessons": [{"lesson_id": x["lesson_id"], "title": x["title"]} for x in s["lessons"] if x["status"] != "AUTHORED_DRAFT"],
            "x_authored_lesson_ids": authored,
            "x_planned_lesson_count": len(s["lessons"]),
            "x_approval": {"state": "DRAFT", "approved_by": None, "origin": AUTHORING_NOTE},
        })
    return out


MAP = {
    "status": "draft", "origin": AUTHORING_NOTE, "curriculum_version": CURRICULUM_VERSION,
    "spec_stage_descriptions": SPEC_DESC, "title_en_proposal": TITLE_EN,
    "domains": [{"id": d, "name": n, "emphasis_by_stage": dict(zip([s["stage_id"] for s in STAGES], EMPHASIS[d]))} for d, n in DOMAINS],
    "stages": STAGES,
}
