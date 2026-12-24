"""Authoring helpers. Emits JSON that follows Spec v1.0 section 7 (7 entities)
plus clearly named `x_` extension fields (see docs/content-contract/CONTENT_SCHEMA_MAPPING.md).

Everything produced is status "draft". Nothing here approves or publishes.
"""
import hashlib, json, os, re
from gpc_data import GPCS, TRICKY, LESSON_ORDER, ORD
from gpc_check import analyze_text, LEX
from adult_vi import vi
from feedback_vi import vi_feedback
from pictures import PICTURES, formation_svg

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CONTENT_VERSION = "0.2.0-draft"
CURRICULUM_VERSION = "0.1.0-draft"
AUTHORING_NOTE = "AUTHORED_BY_CLAUDE_UNDER_PO_AUTHORIZATION (DR-001); not reviewed by a literacy expert"

ASSETS, RUBRICS, LESSONS, SKILL_USED = {}, {}, {}, set()

SKILLS = {
    "print.concepts": "Concepts of print: direction, return sweep, spaces, picture vs print",
    "print.word_sentence": "Distinguish letter, word, sentence; sentence punctuation and capitals (recognition)",
    "alphabet.letter_names": "Recognise and name letters",
    "alphabet.case_matching": "Match upper- and lower-case forms",
    "alphabet.order": "Alphabet order",
    "phonemic.awareness": "Hear and manipulate sounds in spoken words (audio-dependent)",
    "phonics.gpc": "Grapheme-phoneme correspondence (sound to letter, letter to sound)",
    "phonics.blending": "Blend sounds to read a word",
    "phonics.segmenting": "Segment a word into sounds / graphemes",
    "phonics.encoding": "Spell a word from its sounds (grapheme choice)",
    "decoding.word_reading": "Read decodable words",
    "decoding.tricky_words": "Read tricky (exception) words",
    "reading.sentence": "Read decodable sentences",
    "reading.fluency.accuracy": "Accurate reading of connected text",
    "comprehension.literal": "Literal comprehension of a decodable text",
    "comprehension.sequencing": "Sequence events",
    "comprehension.vocabulary": "Vocabulary in context",
    "writing.prewriting": "Pre-writing strokes and posture",
    "writing.letter_formation": "Letter formation",
    "writing.spelling": "Spell words",
    "writing.dictation": "Write a dictated word or sentence",
    "writing.sentence": "Write a sentence (capital, spaces, end mark)",
    "writing.punctuation": "Use sentence punctuation",
}

RETRY = {"max_attempts": None, "hint_after_wrong_attempts": 1, "reveal_after_wrong_attempts": 2,
         "x_status": "PROPOSAL - retry policy values are not decided in Spec v1.0"}


def skill(*tags):
    for t in tags:
        assert t in SKILLS, f"unknown skill tag {t}"
        SKILL_USED.add(t)
    return list(tags)


# ---------------------------------------------------------------- assets
def _recorded():
    """Draft machine-voice files that really exist (written by tools/draft-audio). Never approved here."""
    p = os.path.join(ROOT, "content-drafts", "audio", "index.json")
    return json.load(open(p, encoding="utf-8"))["files"] if os.path.exists(p) else {}


RECORDED = _recorded()
DRAWN = {**{f"IMG-OBJ-{w}": svg for w, svg in PICTURES.items()}, **{f"IMG-FORM-{x}": formation_svg(x) for x in "abcdefghijklmnopqrstuvwxyz"}}


def asset(aid, atype, kind, target, script, description=None, lesson=None):
    """Register an asset slot. MISSING until a real file exists; a machine-voice file makes it DRAFT, never approved."""
    a = ASSETS.setdefault(aid, {
        "asset_id": aid, "asset_type": atype, "uri": None,
        "mime_type": None, "locale": "en-US", "target": target,
        "source": None, "creator": None, "license": None,
        "version": "0.0.0-missing", "qa_status": "MISSING", "transcript_match": None,
        "x_kind": kind, "x_script_or_description": script, "x_notes": description,
        "x_used_by": [],
    })
    rec = RECORDED.get(aid)
    if rec and rec["script"] == script and a["qa_status"] == "MISSING":
        a.update(uri=rec["uri"], mime_type="audio/mpeg", source=rec["source"], creator=rec["creator"], license=rec["license"],
                 version=rec["version"], qa_status="DRAFT")
        a["x_auto_check"] = rec["auto_check"]
        a["x_provenance"] = rec.get("provenance", {"voice": "machine", "speaker": None, "rights": None, "expert_review": None})
    if aid in DRAWN:
        a.update(uri=f"images/{aid.lower()}.svg", mime_type="image/svg+xml", source="Own drawing for this project (tools/content-authoring/pictures.py, letterforms.py)",
                 creator="Drawn as code by Claude; not reviewed", license="Project-owned, no third-party material", version="0.1.0-draft", qa_status="DRAFT")
    if lesson and lesson not in a["x_used_by"]:
        a["x_used_by"].append(lesson)
    return aid


def phoneme_id(g, p):
    """One sound, one recording: c, k and ck share the same file."""
    return "AUD-PH-" + {"/k/": "k", "/f/": "f", "/l/": "l", "/z/": "z"}.get(p, "s" if g == "ss" else g)


def a_phoneme(g, p, lesson):
    pid = phoneme_id(g, p)
    return asset(pid, "audio", "phoneme", f"{p}",
                 f"Say ONLY the sound {p}, once, pure: no added 'uh' vowel. "
                 f"Record a second take held ~1.5 s if the sound is continuous.",
                 "Pure phoneme, en-US, one speaker.", lesson)


def a_word(w, lesson):
    how = " Say the weak form /\u0259/, NOT the letter name." if w == "a" else (" Say it as in 'the cat': /\u00f0\u0259/." if w == "the" else "")
    return asset(f"AUD-WD-{w.lower()}", "audio", "word", w,
                 f"Say the word '{w}' once, clearly, en-US, neutral intonation.{how}", None, lesson)


def a_say(text, lesson=None):
    """Spoken instruction, question, hint or explanation (C1). One clip per distinct text, shared by all lessons."""
    assert not IPA.search(text), f"IPA in learner speech: {text}"
    aid = "AUD-SY-" + hashlib.sha256(text.encode()).hexdigest()[:10]
    return asset(aid, "audio", "instruction", text, f"Read aloud to the learner, warm and slow, en-US: \"{text}\"", None, lesson)


# IPA symbols or slashed phonemes are for reviewers only (LITERACY_TEACHING_STANDARD section 2). Learner fields must never match.
IPA = re.compile(r"[\u0250-\u02af\u00e6\u00f0\u03b8\u014b\u02c8\u02cc\u02d0]|(?<![A-Za-z0-9])/[^\s/]{1,4}/(?![A-Za-z0-9])")


def a_form(letter, lesson):
    return asset(f"IMG-FORM-{letter}", "image", "letter_formation", letter,
                 f"Static stroke-order diagram for lower-case '{letter}' with numbered arrows and start dot.",
                 "Alt text = the formation cue in letter_formation.json.", lesson)


def a_mouth(g, lesson):
    return asset(f"IMG-MOUTH-{g}", "image", "mouth_position", g,
                 f"Static side-view mouth/tongue position for the sound of '{g}'.",
                 "Needs phonetics/speech-language specialist review.", lesson)


def a_ill(lid, n, desc):
    return asset(f"IMG-ILL-{lid}-{n:02d}", "image", "illustration", desc, desc,
                 "Illustration must support meaning only; no text in picture.", lid)


def a_sent(text, lesson):
    aid = "AUD-SN-" + re.sub(r"[^a-z]+", "-", text.lower()).strip("-")
    return asset(aid, "audio", "sentence", text,
                 f"Read aloud: \"{text}\"  (en-US, natural phrasing, not word-by-word)", None, lesson)


def a_obj(w):
    """Object picture that shows the meaning of one word (own drawing, draft). Shown only AFTER the word was read."""
    return asset(f"IMG-OBJ-{w}", "image", "object_picture", w, f"Simple picture of: {w}. No text.", "Own SVG drawing; needs human check.", None)


def a_pass(lid, text):
    return asset(f"AUD-PS-{lid}", "audio", "passage_narration", text[:60] + "...",
                 f"Narrate the whole passage at a slow, clear pace: \"{text}\"", None, lid)


def a_letter_name(letter, lesson):
    return asset(f"AUD-LN-{letter}", "audio", "letter_name", letter,
                 f"Say the NAME of the letter '{letter}' (not its sound), once.", None, lesson)


# ---------------------------------------------------------------- lesson
def stable_shuffle(seq, seed):
    """Same input, same order on every build, so generated files stay reproducible."""
    return [x for _, x in sorted(enumerate(seq), key=lambda p: hashlib.sha256(f"{seed}|{p[0]}".encode()).hexdigest())]


AND_NOTE = "The word and ends with two sounds close together: n, d. If it is hard, say a, n, d slowly, then the whole word."

class Lesson:
    def __init__(self, lid, stage_id, title, objectives, prereq_lessons,
                 prereq_knowledge, new_knowledge, review_knowledge):
        self.lid, self.stage_id = lid, stage_id
        self.d = {
            "lesson_id": lid, "stage_id": stage_id, "title": title, "order": ORD[lid] + 1,
            "objectives": [{"objective_id": f"{lid}.O{i+1}", "text": t, "x_text_vi": vi(t)} for i, t in enumerate(objectives)],
            "x_title_vi": vi(title),
            "status": "draft", "content_version": CONTENT_VERSION,
            "prerequisites": prereq_lessons,
            "blocks": [],
            "x_prerequisite_knowledge": prereq_knowledge,
            "x_new_knowledge": new_knowledge,
            "x_review_knowledge": review_knowledge,
            "x_approval": {"state": "DRAFT", "approved_by": None, "origin": AUTHORING_NOTE},
        }
        self.exercises = []
        self._nb = 0
        self._ne = 0
        LESSONS[lid] = self

    @property
    def objective_ids(self):
        return [o["objective_id"] for o in self.d["objectives"]]

    # --- blocks
    def block(self, btype, title, body, phase, examples=None, assets=(), meta=None, view=None, say=None, adult=None, play=()):
        """view: how the app shows the block. say: the short line spoken to the learner (default: body).
        play: audio sequence after `say`. adult: note for the adult, {"en","vi"}."""
        self._nb += 1
        bid = f"BL-{self.lid}-{self._nb:02d}"
        if btype == "summary":
            view, say = "summary", say or "Well done! You finished this lesson."
        if btype == "intro":
            view = "intro"
        m = {"title": title, "title_vi": vi(title), "x_phase": phase}
        if meta:
            m.update(meta)
        if btype != "exercise":
            line = say or body
            m["say"] = {"text": line, "vi": vi(line), "audio": a_say(line, self.lid)}
            m["play"] = list(play)
        if view:
            m["view"] = view
        if adult:
            m["adult"] = adult if isinstance(adult, dict) else {"en": adult, "vi": vi(adult)}
        assets = list(assets) + [x for x in play if x not in assets]
        self.d["blocks"].append({
            "block_id": bid, "type": btype, "order": self._nb, "body": body,
            "examples": examples or [], "asset_refs": list(assets), "metadata": m,
        })
        return bid

    def exblock(self, phase, ex_ids, title, body):
        return self.block("exercise", title, body, phase, meta={"exercise_ids": list(ex_ids)})

    # --- exercises
    def _add(self, typ, phase, obj, instr, prompt, key, fb, tags, *, options=None, items=None,
             accepted=None, scoring=None, text=(), assets=(), remed=None, rem_note="",
             requires_audio=False, extra=None, say=None, stimulus=(), interaction=None, target=None, word=None):
        self._ne += 1
        eid = f"EX-{self.lid}-{self._ne:02d}"
        ok, bad = fb[0], fb[1]
        # Feedback design (Gate C): first wrong attempt gets a nudge (+hint), NOT the answer; the
        # explanation is shown when correct or after reveal_after_wrong_attempts (RETRY policy).
        explanation = ok[5:] if ok.startswith("Yes! ") else None
        if bad.startswith("Not quite. ") and explanation:
            bad = "Not quite. Look again and try once more."
        feedback = {"correct": ok, "incorrect": bad}
        if explanation:
            feedback["explanation"] = explanation
        if len(fb) > 2 and fb[2]:
            feedback["hint"] = fb[2]
        ex = {
            "exercise_id": eid, "type": typ, "prompt": prompt, "options": options, "items": items,
            "accepted_answers": accepted, "answer_key": key, "feedback": feedback,
            "scoring": scoring, "retry_policy": RETRY, "skill_tags": tags,
            "status": "draft", "content_version": CONTENT_VERSION,
            "x_lesson_id": self.lid, "x_phase": phase,
            "x_objective_ids": [self.d["objectives"][i]["objective_id"] if isinstance(i, int) else i
                                for i in (obj if isinstance(obj, (list, tuple)) else [obj])],
            "x_instructions": instr,
            "x_say": say or prompt, "x_say_vi": vi(say or prompt),
            "x_hint_vi": vi_feedback(fb[2]) if len(fb) > 2 and fb[2] else None, "x_explanation_vi": vi_feedback(explanation) if explanation else None,
            "x_interaction": interaction,
            "x_target": target,        # {"kind": "word"|"grapheme"|"line", "text": ...}: print the learner looks at. Never the answer.
            "x_answer_word": word,     # word whose sounds/letters are shown AFTER the answer
            "x_audio": {"say": a_say(say or prompt, self.lid), "stimulus": list(stimulus),
                        "explanation": a_say(explanation, self.lid) if explanation else None,
                        "hint": a_say(fb[2], self.lid) if len(fb) > 2 and fb[2] else None},
            "x_decodable_check": {"lesson_id": self.lid, "texts": list(text)},
            "x_asset_refs": list(assets),
            "x_requires_audio": requires_audio,
            "x_remediation": {"lesson_id": remed.split("-", 1)[1].rsplit("-", 1)[0], "block_id": remed, "note": rem_note} if remed else None,
        }
        if extra:
            ex.update(extra)
        self.exercises.append(ex)
        return eid

    @staticmethod
    def _opts(texts):
        assert len(set(texts)) == len(texts), f"duplicate option text {texts}"
        return [{"id": f"o{i+1}", "text": t} for i, t in enumerate(texts)]

    def sc(self, phase, obj, instr, prompt, options, answer, why, tags, hint=None, text=None,
           remed=None, rem_note="", assets=(), audio=None, listen=False, **kw):
        """single_choice (or listen_and_select when listen=True)."""
        assert answer in options, (self.lid, prompt, answer, options)
        opts = self._opts(options)
        key = next(o["id"] for o in opts if o["text"] == answer)
        typ = "listen_and_select" if listen else "single_choice"
        kw.setdefault("interaction", "pick")
        kw.setdefault("say", instr if listen else prompt)
        if audio:
            kw.setdefault("stimulus", [audio])
        assets = list(assets) + ([audio] if audio else [])
        return self._add(typ, phase, obj, instr, prompt, key,
                         ("Yes! " + why, "Not quite. " + why, hint), tags, options=opts,
                         scoring={"method": "all_or_nothing", "max_points": 1},
                         text=options if text is None else text, assets=assets, remed=remed,
                         rem_note=rem_note, requires_audio=bool(audio) or listen, **kw)

    def ms(self, phase, obj, instr, prompt, options, answers, why, tags, hint=None, text=None,
           remed=None, rem_note="", audio=None, assets=(), **kw):
        kw.setdefault("interaction", "pick_many")
        if audio:
            kw.setdefault("stimulus", [audio])
        for a in answers:
            assert a in options
        opts = self._opts(options)
        key = sorted(o["id"] for o in opts if o["text"] in answers)
        return self._add("multiple_select", phase, obj, instr, prompt, key,
                         ("Yes! " + why, "Not quite. " + why, hint), tags, options=opts,
                         scoring={"method": "all_or_nothing", "max_points": 1},
                         text=options if text is None else text, remed=remed, rem_note=rem_note,
                         assets=list(assets) + ([audio] if audio else []), requires_audio=bool(audio), **kw)

    def gr(self, graphemes):
        """Mark the last exercise's options/items as GRAPHEMES to be checked against the taught set."""
        self.exercises[-1]["x_decodable_check"]["graphemes"] = list(graphemes)

    def match(self, phase, obj, instr, prompt, pairs, why, tags, hint=None, text=None,
              remed=None, rem_note="", **kw):
        kw.setdefault("interaction", "match")
        kw.setdefault("say", instr)
        lefts = [p[0] for p in pairs]
        rights = [p[1] for p in pairs]
        assert len(set(lefts)) == len(lefts) and len(set(rights)) == len(rights)
        L = [{"id": f"l{i+1}", "text": t} for i, t in enumerate(lefts)]
        shown = stable_shuffle(rights, f"{self.lid}|{prompt}|{rights}")   # neither the same row nor mirrored
        for n in range(20):
            if not any(a == b for a, b in zip(shown, rights)) or len(rights) < 3 and shown != rights:
                break
            shown = stable_shuffle(rights, f"{self.lid}|{prompt}|{rights}|{n}")
        R = [{"id": f"r{i+1}", "text": t} for i, t in enumerate(shown)]
        rid = {r["text"]: r["id"] for r in R}
        key = [[L[i]["id"], rid[rights[i]]] for i in range(len(pairs))]
        return self._add("matching", phase, obj, instr, prompt, key,
                         ("Yes! " + why, "Not quite. " + why, hint), tags,
                         items={"left": L, "right": R},
                         scoring={"method": "proportional_per_pair", "max_points": len(pairs)},
                         text=(lefts + rights) if text is None else text, remed=remed, rem_note=rem_note, **kw)

    def order(self, phase, obj, instr, prompt, correct_order, why, tags, hint=None, text=None,
              remed=None, rem_note="", scramble=True, layout=None, audio=None, **kw):
        kw.setdefault("interaction", "tap_order" if layout else "build")
        kw.setdefault("say", instr)
        if audio:
            kw.setdefault("stimulus", [audio])
        n = len(correct_order)
        # Neither the answer order nor its mirror image: tapping left-to-right or right-to-left must not pass.
        shown, right = list(correct_order), list(correct_order)
        for attempt in range(20):
            shown = stable_shuffle(right, f"{self.lid}|{prompt}|{right}|{attempt}")
            if shown != right and (n < 3 or shown != right[::-1]):
                break
        if shown == right:
            shown = shown[1:] + shown[:1]
        if not scramble:   # items are displayed in a fixed layout; learner taps them in reading order
            shown = list(correct_order)
        items = [{"id": f"i{j+1}", "text": t} for j, t in enumerate(shown)]
        used, key = set(), []
        for t in correct_order:
            for it in items:
                if it["text"] == t and it["id"] not in used:
                    key.append(it["id"]); used.add(it["id"]); break
        return self._add("ordering", phase, obj, instr, prompt, key,
                         ("Yes! " + why, "Not quite. " + why, hint), tags, items=items,
                         scoring={"method": "all_or_nothing", "max_points": 1},
                         text=[] if text is None else text, remed=remed, rem_note=rem_note, assets=[audio] if audio else (),
                         requires_audio=bool(audio), extra={"x_layout": layout} if layout else None, **kw)

    def fill(self, phase, obj, instr, prompt, accepted, why, tags, hint=None, text=None,
             audio=None, assets=(), remed=None, rem_note="", check_accepted=True, **kw):
        kw.setdefault("interaction", "spell")
        kw.setdefault("say", instr)
        if audio:
            kw.setdefault("stimulus", [audio])
        accepted = list(accepted)
        if ORD[self.lid] < ORD["L01-01"]:   # Stage 00: typed letter names, no decoding involved
            check_accepted = False
        assets = list(assets) + ([audio] if audio else [])
        return self._add("fill_in", phase, obj, instr, prompt, accepted[0],
                         ("Yes! " + why, "Not quite. " + why, hint), tags, accepted=accepted,
                         scoring={"method": "all_or_nothing", "max_points": 1},
                         text=(accepted if check_accepted else []) + ([] if text is None else list(text)),
                         assets=assets, remed=remed, rem_note=rem_note, requires_audio=bool(audio),
                         extra={"x_case_sensitive": False, "x_trim_whitespace": True}, **kw)

    def passage_q(self, phase, obj, instr, passage_block, questions, why_all, tags,
                  remed=None, rem_note="", assets=()):
        """read_passage_answer. questions: list of (prompt, options, answer, why)."""
        items, key = [], {}
        for qi, (q, opts, ans, why) in enumerate(questions):
            o = self._opts(stable_shuffle(opts, f"{self.lid}|{q}"))
            qid = f"q{qi+1}"
            items.append({"question_id": qid, "prompt": q, "x_prompt_vi": vi(q), "options": o, "feedback": why, "x_feedback_vi": vi_feedback(why),
                          "x_audio": {"say": a_say(q, self.lid), "explanation": a_say(why, self.lid)}})
            key[qid] = next(x["id"] for x in o if x["text"] == ans)
        return self._add("read_passage_answer", phase, obj, instr, "Read the passage. Then answer the questions.",
                         key, ("Yes! " + why_all, "Not quite. Read the sentence again. " + why_all, None), tags,
                         items=items, scoring={"method": "proportional_per_question", "max_points": len(items)},
                         text=[], assets=assets, remed=remed, rem_note=rem_note,
                         interaction="passage", say="Read the text first. Then listen to each question.",
                         extra={"x_passage_block_id": passage_block})

    def written(self, phase, obj, instr, prompt, rubric_id, model, common_errors, correction, tags,
                text=(), assets=(), remed=None, rem_note="", offscreen=True, mode="paper", items=None, bank=None, say=None):
        """mode: strokes | letters | direction | dictate_words | dictate_sentence | own_sentence.
        items: [{"text","audio"}] for dictation - heard while writing, shown only after the learner has finished."""
        assert rubric_id in RUBRICS, rubric_id
        r = RUBRICS[rubric_id]
        return self._add("short_written_response", phase, obj, instr, prompt,
                         {"type": "rubric", "rubric_id": rubric_id},
                         ("Compare your writing with the checklist. " + r["x_feedback_pass"],
                          "Check each line of the checklist. " + r["x_feedback_revise"], None), tags,
                         scoring={"method": "rubric", "max_points": r["max_points"], "rubric_id": rubric_id,
                                  "scored_by": "adult reviewer or learner self-check; AI may not assign the official score"},
                         text=list(text), assets=assets, remed=remed, rem_note=rem_note,
                         extra={"x_model_responses": model, "x_common_errors": common_errors,
                                "x_correction_guidance": correction,
                                "x_response_mode": "on_paper_then_self_check" if offscreen else "typed",
                                "x_write_mode": mode, "x_word_bank": bank,
                                "x_engine_note": "recorded as an attempt without right/wrong or score; checked by an adult or by the learner with the rubric"},
                         items=items, say=say or instr, requires_audio=bool(items), interaction="write",
                         stimulus=[i["audio"] for i in items or []])

    # --- passage block
    def passage(self, title, text, naturalness, illus_desc, remed=None, kind="decodable_passage"):
        info = analyze_text(text, self.lid)
        n = len(self.d["blocks"]) + 1
        asset_ids = [a_pass(self.lid, text)]
        if illus_desc:
            asset_ids.append(a_ill(self.lid, 1, illus_desc))
        meta = {"kind": kind, "passage": {
            "title": title, "text": text, "locale": "en-US",
            "grapheme_scope": info["grapheme_phoneme_pairs_used"],
            "new_in_this_lesson": info["new_in_this_lesson"],
            "exception_words": info["tricky_words_used"],
            "stats": {k: info[k] for k in ("word_count", "unique_words", "sentence_count",
                                           "avg_words_per_sentence", "max_phonemes_in_word", "tricky_ratio")},
            "x_naturalness_self_assessment": naturalness,
            "x_naturalness_review": "PENDING_HUMAN_REVIEW",
        }}
        return self.block("example", f"Read: {title}", "Read the passage aloud, then check the words you found hard.",
                          "reading", examples=[text], assets=asset_ids, meta=meta, view="passage",
                          say="Read the text by yourself first. Then listen to check.", play=[asset_ids[0]],
                          # Final blends are taught in Stage 02 (REVIEW_13 c7); until then the adult helps with this one word.
                          adult=AND_NOTE if self.lid.startswith("L01") and " and " in text else None)

    def asset_gaps(self):
        """Counted from the data, never typed by hand (L00-03 once claimed 2 listening exercises when there were 4)."""
        ids = {a for b in self.d["blocks"] for a in b["asset_refs"]} | {a for e in self.exercises for a in e["x_asset_refs"]}
        miss = [ASSETS[a] for a in ids if ASSETS[a]["qa_status"] == "MISSING"]
        blocked = [e for e in self.exercises if e["x_requires_audio"]
                   and any(ASSETS[a]["qa_status"] == "MISSING" for a in e["x_audio"]["stimulus"])]
        return [f"Missing files: {sum(a['asset_type'] == 'audio' for a in miss)} audio, {sum(a['asset_type'] == 'image' for a in miss)} image.",
                f"{len(blocked)} of {sum(e['x_requires_audio'] for e in self.exercises)} listening exercises need an adult to read aloud because the sound file is missing.",
                "Every sound file that exists is a DRAFT machine voice; no person has listened to and approved it."]

    def out(self):
        # Every lesson looks back first: the warm-up stands right after the opening, wherever it was written.
        b = self.d["blocks"]
        warm = [x for x in b if x["metadata"]["x_phase"] == "review"]
        rest = [x for x in b if x["metadata"]["x_phase"] != "review"]
        self.d["blocks"] = rest[:1] + warm + rest[1:]
        for n, x in enumerate(self.d["blocks"]):
            x["order"] = n + 1
        # derive lesson-level scope
        pairs_before, pairs_new = [], []
        for g in GPCS:
            ob = ORD[g["introduced_in"]]
            if ob < ORD[self.lid]:
                pairs_before.append(f"{g['grapheme']}->{g['phoneme']}")
            elif ob == ORD[self.lid]:
                pairs_new.append(f"{g['grapheme']}->{g['phoneme']}")
        self.d["x_gpc_scope"] = {"taught_before": pairs_before, "new_in_this_lesson": pairs_new,
                                 "tricky_words_taught_before": sorted(w for w, v in TRICKY.items() if ORD[v[0]] < ORD[self.lid]),
                                 "tricky_words_new": sorted(w for w, v in TRICKY.items() if v[0] == self.lid)}
        self.d["x_known_gaps"] = [g for g in self.d.get("x_known_gaps", [])] + self.asset_gaps()
        self.d["x_exercise_ids"] = [e["exercise_id"] for e in self.exercises]
        return self.d


def write_json(path, obj):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2, sort_keys=False)
        f.write("\n")
    return full


def add_rubric(rid, stage_id, applies_to, criteria, common_errors, correction, fb_pass, fb_revise,
               pass_proposal):
    """criteria: list of (id, description, [level descriptors 0..n])."""
    crit = []
    for cid, desc, levels in criteria:
        crit.append({"criterion_id": cid, "description": desc,
                     "levels": [{"score": i, "descriptor": d} for i, d in enumerate(levels)]})
    mx = sum(len(c["levels"]) - 1 for c in crit)
    assert re.search(rf"\bof {mx}\b", pass_proposal), f"{rid}: threshold '{pass_proposal}' does not match the maximum {mx}"
    for c in crit:
        c["x_description_vi"] = vi(c["description"])
    RUBRICS[rid] = {
        "rubric_id": rid, "stage_id": stage_id, "applies_to": applies_to, "criteria": crit,
        "max_points": mx, "x_common_errors": common_errors, "x_correction_guidance": correction,
        "x_feedback_pass": fb_pass, "x_feedback_revise": fb_revise,
        "x_pass_proposal": pass_proposal + " (PROPOSAL - mastery thresholds are an open PO decision, Spec 14)",
        "x_scored_by": "adult reviewer or learner self-check; AI may not assign the official score",
        "status": "draft", "content_version": CONTENT_VERSION,
        "x_approval": {"state": "DRAFT", "approved_by": None, "origin": AUTHORING_NOTE},
    }
    return rid
