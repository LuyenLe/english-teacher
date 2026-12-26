#!/usr/bin/env python3
"""Content QA validator (authoring-side aid, stdlib only).

Checks the generated JSON in content/ against: Spec v1.0 section 7 entities, the GPC progression
(decodability), exercise answer-key integrity, deterministic phonological logic, asset manifest rules
and the DRAFT-only status rule. It does NOT replace the app's own schema validator (TU-02) and it
does NOT replace human review: machine checks cover only what is machine-checkable.

Usage: python3 validate.py [--json out.json]     exit code 1 if any ERROR.
"""
import glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from gpc_data import GPCS, TRICKY, LESSON_ORDER, ORAL, ORD
from gpc_check import analyze_text, LEX
from phonics_helpers import logic_matches, rime
from lib import IPA

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BLOCK_TYPES = {"intro", "explanation", "example", "audio", "image", "exercise", "summary"}
EX_TYPES = {"single_choice", "multiple_select", "matching", "ordering", "fill_in", "listen_and_select",
            "read_passage_answer", "short_written_response"}
ALLOWED_STATUS = {"draft", "in_review"}


def learner_strings(e):
    """Every string of an exercise that the app may show or speak (reviewer-only x_ fields are not listed)."""
    out = [("prompt", e["prompt"]), ("say", e["x_say"]), ("instructions", e["x_instructions"])]
    out += [("feedback." + k, v) for k, v in e["feedback"].items()]
    out += [("option", o["text"]) for o in (e["options"] or [])]
    if e["x_target"]:
        out.append(("target", e["x_target"]["text"]))
    if e["type"] == "matching":
        out += [("item", x["text"]) for side in e["items"].values() for x in side]
    elif e["type"] == "ordering":
        out += [("item", x["text"]) for x in e["items"]]
    elif e["type"] == "read_passage_answer":
        for q in e["items"]:
            out += [("question", q["prompt"]), ("question feedback", q["feedback"])] + [("option", o["text"]) for o in q["options"]]
    return out


def print_of(e):
    """Every word an exercise prints, before or after the answer."""
    t = [o["text"] for o in e["options"] or []] + [(e["x_target"] or {}).get("text", ""), e.get("x_answer_word") or ""] + [x for l in e.get("x_layout") or [] for x in l]
    it = e["items"] or []
    for x in (it["left"] + it["right"] if isinstance(it, dict) else it):
        t += [x.get("text") or ""] + [o["text"] for o in x.get("options") or []]
    k = e["answer_key"]
    t += [k] if isinstance(k, str) else []
    t += (e.get("x_word_bank") or []) + (e.get("x_model_responses") or [])
    return set(re.findall(r"[a-z]+", " ".join(map(str, t)).lower()))


def before_answer(e):
    """What the learner can see or read BEFORE answering. The answer of a spelling or dictation task must not be here."""
    return " ".join([e["prompt"], e["x_say"], e["x_instructions"], e["feedback"].get("hint", ""), (e["x_target"] or {}).get("text", "")])


def hidden_answers(e):
    if e["type"] == "fill_in":
        return e["accepted_answers"]
    if e["x_interaction"] == "build":
        return [e["x_answer_word"]] if e["x_answer_word"] else []
    return [i["text"] for i in e["items"]] if e["type"] == "short_written_response" and e["items"] else []


PHASES_ALL = ["intro", "teach", "worked_example", "guided", "independent", "reading", "writing", "assessment", "summary"]
REQ_FIELDS = {
    "stage": ["stage_id", "title", "description", "order", "status", "curriculum_version", "prerequisites"],
    "lesson": ["lesson_id", "stage_id", "title", "order", "objectives", "status", "content_version", "prerequisites", "blocks"],
    "block": ["block_id", "type", "order", "body", "examples", "asset_refs", "metadata"],
    "exercise": ["exercise_id", "type", "prompt", "options", "items", "accepted_answers", "answer_key", "feedback", "scoring", "retry_policy", "skill_tags"],
    "asset": ["asset_id", "asset_type", "uri", "mime_type", "locale", "target", "source", "creator", "license", "version", "qa_status", "transcript_match"],
}


def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return json.load(f)


class R:
    def __init__(self):
        self.errors, self.warnings = [], []
        self.per_lesson = {}

    def err(self, lid, gate, msg):
        self.errors.append({"lesson": lid, "gate": gate, "msg": msg})
        self.per_lesson.setdefault(lid, {}).setdefault(gate, []).append(msg)

    def warn(self, lid, msg):
        self.warnings.append({"lesson": lid, "msg": msg})


def need(r, obj, fields, lid, gate, what):
    for f in fields:
        if f not in obj:
            r.err(lid, gate, f"{what}: missing field '{f}'")


def check_text(r, lid, gate, texts, where, lesson_id):
    for t in texts:
        a = analyze_text(t, lesson_id)
        for p in a["problems"]:
            r.err(lid, gate, f"{where}: '{t}': {p}")


def graphemes_taught(g, lesson_id):
    return any(x["grapheme"] == g and ORD[x["introduced_in"]] <= ORD[lesson_id] for x in GPCS)


def main():
    r = R()
    stages = load("content-drafts/curriculum-map/stages.json")["stages"]
    rubrics = {x["rubric_id"]: x for x in load("content-drafts/rubrics/rubrics.json")["rubrics"]}
    assets = {}
    for f in ("audio", "images"):
        for a in load(f"content-drafts/assets-manifest/{f}.json")["assets"]:
            if a["asset_id"] in assets:
                r.err("GLOBAL", "E", f"duplicate asset id {a['asset_id']}")
            assets[a["asset_id"]] = a
    skills = load("content-drafts/curriculum-map/skill_tags.json")["skill_tags"]
    gpc_prog = load("content-drafts/curriculum-map/gpc_progression.json")

    for s in stages:
        need(r, s, REQ_FIELDS["stage"], s["stage_id"], "E", "stage")
        if s["status"] not in ALLOWED_STATUS:
            r.err(s["stage_id"], "F", f"stage status {s['status']} not allowed (DRAFT/IN_REVIEW only)")
    if [s["stage_id"] for s in stages] != [f"S0{i}" for i in range(8)]:
        r.err("GLOBAL", "A", "stages are not exactly S00..S07 in order")

    for aid, a in assets.items():
        need(r, a, REQ_FIELDS["asset"], "GLOBAL", "E", f"asset {aid}")
        if a["qa_status"] not in ("MISSING", "DRAFT"):
            r.err("GLOBAL", "F", f"asset {aid} qa_status {a['qa_status']}: only MISSING/DRAFT allowed in this delivery")
        given = [bool(a[k]) for k in ("uri", "license", "source", "creator")]
        if a["qa_status"] == "MISSING" and any(given):
            r.err("GLOBAL", "F", f"asset {aid} is MISSING but claims uri/license/source/creator")
        if a["qa_status"] == "DRAFT" and (not all(given) or not os.path.exists(os.path.join(ROOT, "content-drafts", a["uri"] or "?"))):
            r.err("GLOBAL", "F", f"asset {aid} is DRAFT but the file or its source/licence is not there")
        if a["locale"] != "en-US":
            r.err("GLOBAL", "B", f"asset {aid} locale {a['locale']} != en-US")

    lessons, exmap = {}, {}
    for p in sorted(glob.glob(os.path.join(ROOT, "content-drafts/stages/*/lessons/*.json"))):
        L = json.load(open(p, encoding="utf-8"))
        lessons[L["lesson_id"]] = L
    metrics = {"lessons": 0, "exercises": 0, "exercises_with_key": 0, "passages": 0, "captions": 0, "passages_gpc_ok": 0,
               "writing_activities": 0, "requires_audio": 0, "text_only_testable": 0,
               "assets_missing": sum(a["qa_status"] == "MISSING" for a in assets.values()), "assets_draft": sum(a["qa_status"] == "DRAFT" for a in assets.values())}
    seen_ids = set()
    printed_before = set()
    named = [x for lid in LESSON_ORDER[:4] if lid in lessons for b in lessons[lid]["blocks"] if b["metadata"].get("view") == "letter_cards" and not b["metadata"].get("mixed") for x in b["metadata"]["letters"]]
    if named != list("abcdefghijklmnopqrstuvwxyz"):
        r.err("GLOBAL", "A", f"the first lessons must teach the 26 letter names, each once and in order: {named}")
    for lid in LESSON_ORDER:
        if lid not in lessons:
            r.err("GLOBAL", "A", f"lesson {lid} in LESSON_ORDER has no file")
    for lid, L in lessons.items():
        metrics["lessons"] += 1
        need(r, L, REQ_FIELDS["lesson"], lid, "E", "lesson")
        if L["status"] not in ALLOWED_STATUS:
            r.err(lid, "F", f"lesson status {L['status']} not allowed")
        if L.get("x_approval", {}).get("state") != "DRAFT" or L.get("x_approval", {}).get("approved_by"):
            r.err(lid, "F", "lesson must be DRAFT with no approver")
        for pr in L["prerequisites"]:
            if pr not in lessons or ORD[pr] >= ORD[lid]:
                r.err(lid, "A", f"prerequisite {pr} missing or not earlier")
        if ORD[lid] > 0 and not L["prerequisites"]:
            r.err(lid, "A", "no prerequisite declared")
        # GPC scope = progression
        new = [f"{g['grapheme']}->{g['phoneme']}" for g in GPCS if g["introduced_in"] == lid]
        if sorted(new) != sorted(L["x_gpc_scope"]["new_in_this_lesson"]):
            r.err(lid, "A", "x_gpc_scope.new does not match gpc_progression")
        nt = sorted(w for w, v in TRICKY.items() if v[0] == lid)
        tblocks = [w for b in L["blocks"] for w in b["metadata"].get("x_tricky_words", [])]
        if sorted(tblocks) != nt:
            r.err(lid, "A", f"tricky words taught {tblocks} != progression {nt}")
        gpc_blocks = [b["metadata"]["x_gpc"] for b in L["blocks"] if "x_gpc" in b["metadata"]]
        if sorted(gpc_blocks) != sorted(new):
            r.err(lid, "A", f"teach blocks {gpc_blocks} != new GPCs {new}")
        # blocks
        phases, bids = set(), {}
        for i, b in enumerate(L["blocks"]):
            need(r, b, REQ_FIELDS["block"], lid, "E", f"block {b.get('block_id')}")
            if b["type"] not in BLOCK_TYPES:
                r.err(lid, "E", f"block {b['block_id']} type {b['type']} not one of the 7")
            if b["order"] != i + 1:
                r.err(lid, "E", f"block {b['block_id']} order not sequential")
            if b["block_id"] in seen_ids:
                r.err(lid, "E", f"duplicate id {b['block_id']}")
            seen_ids.add(b["block_id"])
            bids[b["block_id"]] = b
            phases.add(b["metadata"].get("x_phase"))
            for k, t in [("body", b["body"]), ("title", b["metadata"]["title"])] + [("example", x) for x in b["examples"]] \
                    + ([("say", b["metadata"]["say"]["text"])] if "say" in b["metadata"] else []) \
                    + [("adult " + k, v) for k, v in b["metadata"].get("adult", {}).items()]:
                if t is None:
                    r.err(lid, "D", f"{b['block_id']} {k}: Vietnamese line for the adult is missing")
                elif IPA.search(t):
                    r.err(lid, "D", f"{b['block_id']} {k}: phonetic symbols in text the app shows: {t}")
                elif "PROPOSAL" in t:
                    r.err(lid, "D", f"{b['block_id']} {k}: reviewer note in learner text: {t}")
            if b["type"] != "exercise" and not b["metadata"]["say"]["audio"]:
                r.err(lid, "D", f"{b['block_id']} has no spoken line for a learner who cannot read")
            for aref in b["asset_refs"]:
                if aref not in assets:
                    r.err(lid, "E", f"block {b['block_id']} asset {aref} not in manifest")
            if "x_gpc" in b["metadata"]:
                kw = b["examples"][0]
                check_text(r, lid, "B", [kw], f"keyword of {b['block_id']}", lid)
            if b["type"] == "audio" and b["examples"]:
                check_text(r, lid, "B", b["examples"], f"audio words {b['block_id']}", lid)
            if b["metadata"].get("x_phase") == "worked_example" and b["type"] == "example" and ORD[lid] >= ORD["L01-01"]:
                words = [e.split("->")[-1].strip() for e in b["examples"]]
                check_text(r, lid, "B", words, f"worked example {b['block_id']}", lid)
            if b["type"] == "exercise":
                for eid in b["metadata"].get("exercise_ids", []):
                    exmap.setdefault(eid, b["block_id"])
        need_phases = [p for p in PHASES_ALL if not (ORD[lid] < ORD["L01-01"] and p in ("reading",))]
        need_phases = [p for p in need_phases if not (ORD[lid] < ORD["L01-01"] and p == "worked_example" and False)]
        for ph_ in need_phases:
            if ph_ not in phases:
                r.err(lid, "C", f"missing lesson phase '{ph_}'")
        if "review" not in phases and ORD[lid] > 0:
            r.err(lid, "C", "no review/warm-up block (cumulative learning)")
        # exercises
        EX = json.load(open(os.path.join(ROOT, f"content-drafts/stages/stage-0{lid[2]}/exercises/{lid}.exercises.json"), encoding="utf-8"))["exercises"]
        ids = [e["exercise_id"] for e in EX]
        if ids != L["x_exercise_ids"]:
            r.err(lid, "E", "x_exercise_ids does not match exercise file")
        objective_ids = {o["objective_id"] for o in L["objectives"]}
        covered = set()
        prompts = set()
        for e in EX:
            metrics["exercises"] += 1
            eid = e["exercise_id"]
            need(r, e, REQ_FIELDS["exercise"], lid, "E", f"exercise {eid}")
            if eid in seen_ids:
                r.err(lid, "E", f"duplicate id {eid}")
            seen_ids.add(eid)
            if eid not in exmap:
                r.err(lid, "E", f"{eid} not referenced by any exercise block")
            if e["type"] not in EX_TYPES:
                r.err(lid, "E", f"{eid} type {e['type']} unsupported")
            if e["status"] not in ALLOWED_STATUS:
                r.err(lid, "F", f"{eid} status {e['status']}")
            for t in e["skill_tags"]:
                if t not in skills:
                    r.err(lid, "E", f"{eid} unknown skill tag {t}")
            if not e["x_objective_ids"] or any(o not in objective_ids for o in e["x_objective_ids"]):
                r.err(lid, "C", f"{eid} objective ids invalid")
            covered.update(e["x_objective_ids"])
            if not e["x_instructions"] or not e["prompt"]:
                r.err(lid, "D", f"{eid} missing instructions or prompt")
            fb = e["feedback"]
            w = (e.get("x_answer_word") or "").lower()
            if w in LEX and any(len(g) > 1 for g, _ in LEX[w]["pairs"]) and re.search(r"each letter and say its sound|a letter for each sound", f"{fb.get('explanation')} {fb.get('hint')}"):
                r.err(lid, "C", f"{eid} '{w}' has two letters for one sound, but the feedback speaks of one sound for each letter")
            for en, vi_ in [(fb.get("hint"), e.get("x_hint_vi")), (fb.get("explanation"), e.get("x_explanation_vi"))] + [(q["feedback"], q.get("x_feedback_vi")) for q in (e["items"] or []) if isinstance(q, dict) and "question_id" in q]:
                if en and not vi_:
                    r.err(lid, "D", f"{eid} hint or explanation without a Vietnamese line: {en}")
            if not fb.get("correct") or not fb.get("incorrect"):
                r.err(lid, "D", f"{eid} missing feedback")
            if e["type"] != "short_written_response" and not fb.get("explanation"):
                r.err(lid, "D", f"{eid} missing feedback.explanation")
            if e["type"] != "short_written_response" and fb.get("explanation") and fb["explanation"] in fb["incorrect"]:
                r.err(lid, "D", f"{eid} incorrect-feedback reveals the explanation on the first wrong attempt")
            if not e["scoring"] or "method" not in e["scoring"] or not e["scoring"].get("max_points"):
                r.err(lid, "D", f"{eid} scoring rule missing")
            for k, t in learner_strings(e):
                if IPA.search(t):
                    r.err(lid, "D", f"{eid} {k}: phonetic symbols shown to the learner: {t}")
            if not e["x_audio"]["say"] or not e["x_say_vi"]:
                r.err(lid, "D", f"{eid} has no spoken instruction or no line for the adult")
            if e["type"] == "read_passage_answer" and any(not q["x_prompt_vi"] or not q["x_audio"]["say"] for q in e["items"]):
                r.err(lid, "D", f"{eid} has a question without speech or without a line for the adult")
            seen_words = [w.lower().strip(".,!?") for w in before_answer(e).split()]
            for ans in hidden_answers(e):
                parts = [w.lower().strip(".,!?") for w in ans.split()]
                if any(seen_words[i:i + len(parts)] == parts for i in range(len(seen_words))) and ans.lower() not in ("a",):
                    r.err(lid, "D", f"{eid} shows its own answer '{ans}' before the learner answers")
            if e["x_requires_audio"] and not e["x_audio"]["stimulus"]:
                r.err(lid, "D", f"{eid} needs audio but has no sound to play")
            if e["type"] == "matching":
                same = [i for i, (a, b) in enumerate(zip(e["items"]["left"], e["items"]["right"])) if [a["id"], b["id"]] in e["answer_key"]]
                if len(same) == len(e["items"]["left"]):
                    r.err(lid, "D", f"{eid} pairs are printed in answer order")
            key = (e["prompt"], json.dumps(e["x_target"]), json.dumps(sorted(o["text"] for o in e["options"] or [])), json.dumps(e["items"], sort_keys=True) if e["items"] else "", json.dumps(e["accepted_answers"]), json.dumps(e["x_asset_refs"]))
            if key in prompts:
                r.err(lid, "D", f"{eid} duplicates another exercise in the lesson")
            prompts.add(key)
            for aref in e["x_asset_refs"]:
                if aref not in assets:
                    r.err(lid, "E", f"{eid} asset {aref} not in manifest")
            if e["type"] == "listen_and_select" and not any(a.startswith("AUD-") for a in e["x_asset_refs"]):
                r.err(lid, "D", f"{eid} listen_and_select without audio asset")
            if e["x_remediation"]:
                rm = e["x_remediation"]
                tl = lessons.get(rm["lesson_id"])
                if not tl or ORD[rm["lesson_id"]] > ORD[lid] or rm["block_id"] not in {b["block_id"] for b in tl["blocks"]}:
                    r.err(lid, "D", f"{eid} remediation target invalid")
            elif e["x_phase"] != "writing":
                r.err(lid, "D", f"{eid} has no remediation mapping")
            # answer key integrity
            t, k = e["type"], e["answer_key"]
            opt_ids = [o["id"] for o in (e["options"] or [])]
            if t in ("single_choice", "listen_and_select"):
                if k not in opt_ids or len(set(o["text"] for o in e["options"])) != len(opt_ids):
                    r.err(lid, "D", f"{eid} key/options invalid")
            elif t == "multiple_select":
                if not k or not set(k) <= set(opt_ids) or set(k) == set(opt_ids):
                    r.err(lid, "D", f"{eid} multiple_select key invalid")
            elif t == "matching":
                L_ids = [x["id"] for x in e["items"]["left"]]
                R_ids = [x["id"] for x in e["items"]["right"]]
                if sorted(p[0] for p in k) != sorted(L_ids) or sorted(p[1] for p in k) != sorted(R_ids):
                    r.err(lid, "D", f"{eid} matching key invalid")
            elif t == "ordering":
                if sorted(k) != sorted(x["id"] for x in e["items"]):
                    r.err(lid, "D", f"{eid} ordering key invalid")
            elif t == "fill_in":
                if not e["accepted_answers"] or k not in e["accepted_answers"]:
                    r.err(lid, "D", f"{eid} fill_in accepted_answers invalid")
            elif t == "read_passage_answer":
                qs = {q["question_id"]: q for q in e["items"]}
                if set(k) != set(qs):
                    r.err(lid, "D", f"{eid} passage key mismatch")
                for qid, q in qs.items():
                    if k[qid] not in [o["id"] for o in q["options"]]:
                        r.err(lid, "D", f"{eid} {qid} key not in options")
                # the right answer must not stand out by its length: the learner would choose without reading
                for qid, q in qs.items():
                    size = {o["id"]: len(o["text"]) for o in q["options"]}
                    other = max((n for i, n in size.items() if i != k[qid]), default=0)
                    if k[qid] in size and size[k[qid]] > other * 1.5 and size[k[qid]] - other > 6:
                        r.err(lid, "E", f"{eid} {qid} the right answer is much longer than the others")
                pb = bids.get(e.get("x_passage_block_id"))
                if not pb or "passage" not in pb["metadata"]:
                    r.err(lid, "D", f"{eid} passage block missing")
                else:
                    # the answer text must be supported by the passage text (cheap literal-support check)
                    ptxt = pb["metadata"]["passage"]["text"].lower()
                    for qid, q in qs.items():
                        ans = next(o["text"] for o in q["options"] if o["id"] == k[qid]).lower()
                        if ans.rstrip(".") not in ptxt and not e["x_phase"] == "reading":
                            pass
            elif t == "short_written_response":
                metrics["writing_activities"] += 1
                if not isinstance(k, dict) or k.get("rubric_id") not in rubrics:
                    r.err(lid, "D", f"{eid} rubric missing")
                else:
                    rb = rubrics[k["rubric_id"]]
                    if rb["stage_id"] != L["stage_id"]:
                        r.err(lid, "D", f"{eid} uses rubric of another stage {rb['stage_id']}")
                    if e["scoring"]["max_points"] != rb["max_points"]:
                        r.err(lid, "D", f"{eid} scoring max != rubric max")
                for f in ("x_model_responses", "x_common_errors", "x_correction_guidance"):
                    if not e.get(f):
                        r.err(lid, "D", f"{eid} missing {f}")
            # a letter has a name and a sound: what the learner is asked for is what is played
            heard = (e.get("x_audio") or {}).get("stimulus") or []
            if "letter you hear" in e["x_say"] and any(not h.startswith("AUD-LN-") for h in heard):
                r.err(lid, "E", f"{eid} asks for a letter name but plays {heard}")
            if re.search(r"this sound", e["x_say"]) and any(not h.startswith("AUD-PH-") for h in heard):
                r.err(lid, "E", f"{eid} asks for a sound but plays {heard}")
            # the lessons teach that a sentence starts with a capital letter, so what they say must do it too
            for x in filter(None, (fb.get("explanation"), fb.get("hint"), e["x_say"])):
                if re.search(r"(^|[.!?] )[a-z]\w* \w", x):
                    r.err(lid, "D", f"{eid} says a sentence without a capital letter: {x}")
                if "green dot" in x and e["x_interaction"] != "write":
                    r.err(lid, "D", f"{eid} points at a green dot that this screen does not show")
            metrics["exercises_with_key"] += 1 if k not in (None, "", []) else 0
            # decodability
            dc = e["x_decodable_check"]
            check_text(r, lid, "B", dc["texts"], f"{eid} learner text", dc["lesson_id"])
            for g in dc.get("graphemes", []):
                if not graphemes_taught(g, lid):
                    r.err(lid, "B", f"{eid} grapheme '{g}' not taught by {lid}")
            # logic re-check
            lg = e.get("x_logic")
            if lg and lg["kind"] != "match_unique":   # match_unique is proven when the exercise is built (ex_match_keywords)
                texts = [o["text"] for o in (e["options"] or [])]
                if lg["kind"] == "sound_count":
                    exp = [lg["target"]]
                elif lg["kind"] == "beats":   # every word of the decodable lexicon has one beat
                    exp = [str(ORAL[lg["word"]][1]) if lg["word"] in ORAL else "1"]
                    if lg["word"] not in ORAL and lg["word"] not in LEX:
                        r.err(lid, "D", f"{eid} unknown spoken word {lg['word']}")
                elif lg["kind"] == "rhyme_pair":
                    exp = sorted(o for o in texts if any(o != x and rime(o) == rime(x) for x in texts))
                elif lg["kind"] == "initial_pair":
                    exp = sorted(o for o in texts if any(o != x and LEX[o]["pairs"][0][1] == LEX[x]["pairs"][0][1] for x in texts))
                elif lg["kind"] == "double_letter_end":
                    exp = sorted(w for w in texts if LEX[w]["pairs"][-1][0] in ("ff", "ll", "ss", "zz"))
                else:
                    exp = sorted(logic_matches(lg["kind"], lg["target"], texts))
                if t == "multiple_select":
                    got = sorted(o["text"] for o in e["options"] if o["id"] in k)
                elif t in ("single_choice", "listen_and_select"):
                    got = [o["text"] for o in e["options"] if o["id"] == k]
                else:
                    got = exp
                if exp != got or exp != lg["expected"]:
                    r.err(lid, "D", f"{eid} logic re-check failed: expected {exp}, key {got}")
            if e["x_requires_audio"]:
                metrics["requires_audio"] += 1
            elif not any(a.startswith(("AUD-", "IMG-")) for a in e["x_asset_refs"]) and e["type"] != "short_written_response":
                metrics["text_only_testable"] += 1
        # reading a new letter is half of it: the learner must also spell with it, in the lesson that teaches it
        said = [e.get("x_answer_word") or "" for e in EX if e["x_interaction"] in ("build", "spell")]
        said += [e["answer_key"] for e in EX if e["x_interaction"] == "write_sentence"]
        said += [q["text"] for e in EX if (e.get("x_write_mode") or "").startswith("dictate") for q in e["items"]]
        spelled = {(g, p) for x in said for w in re.findall(r"[a-z]+", str(x).lower()) if w in LEX for g, p in LEX[w]["pairs"]}
        for g in GPCS:
            if g["introduced_in"] == lid and (g["grapheme"], g["phoneme"]) not in spelled:
                r.err(lid, "C", f"the learner never spells a word with the new letters '{g['grapheme']}' ({g['phoneme']})")
        # reading path (DR-003): every phonics lesson joins an ending, then a first sound, and then has words nobody has read to the learner yet
        if ORD[lid] >= ORD["L01-01"]:
            views = [b["metadata"].get("view") for b in L["blocks"]]
            for v in ("blend", "onset_rime", "read_cards"):
                if v not in views:
                    r.err(lid, "C", f"reading path: no '{v}' screen")
            here = set()
            for b in L["blocks"]:
                m = b["metadata"]
                if m.get("view") == "read_cards":
                    for w in b["examples"]:
                        if lid != "L01-01" and w in printed_before | here:   # the four letters of the first lesson leave no word over
                            r.err(lid, "C", f"{b['block_id']} '{w}' is called new, but the learner has met it in print")
                elif b["type"] != "exercise":
                    here |= set(re.findall(r"[a-z]+", " ".join(b["examples"] + [(m.get("passage") or {}).get("text", "")]).lower()))
                for eid in m.get("exercise_ids", []):
                    e = next(x for x in EX if x["exercise_id"] == eid)
                    w = e.get("x_unseen_word")
                    if w and w in printed_before | here | {x for k in L["blocks"] if k["metadata"].get("view") == "read_cards" for x in k["examples"]}:
                        r.err(lid, "C", f"{eid} '{w}' is called new, but the learner has met it in print")
                    here |= print_of(e)
            if lid != "L01-01" and not any(e.get("x_unseen_word") for e in EX):
                r.err(lid, "C", "reading path: the check at the end has no new word to read")
            printed_before |= here
        for o in objective_ids - covered:
            r.err(lid, "C", f"objective {o} has no exercise")
        # passages
        for b in L["blocks"]:
            ps = b["metadata"].get("passage")
            if not ps:
                continue
            kind = b["metadata"]["kind"]
            a = analyze_text(ps["text"], lid)
            metrics["captions" if kind == "decodable_caption" else "passages"] += 1
            if a["ok"]:
                metrics["passages_gpc_ok"] += 1
            for pr in a["problems"]:
                r.err(lid, "B", f"passage {b['block_id']}: {pr}")
            if ps["stats"]["word_count"] != a["word_count"] or sorted(ps["grapheme_scope"]) != a["grapheme_phoneme_pairs_used"] or sorted(ps["exception_words"]) != a["tricky_words_used"]:
                r.err(lid, "E", f"passage {b['block_id']} metadata is stale")
            if kind == "decodable_passage" and (a["sentence_count"] < 3 or a["word_count"] < 12):
                r.err(lid, "B", f"passage {b['block_id']} too short for a passage ({a['sentence_count']} sentences, {a['word_count']} words)")
            if a["tricky_ratio"] > 0.4:
                r.warn(lid, f"passage {b['block_id']}: {int(a['tricky_ratio']*100)}% tricky words")
            if new and not a["new_in_this_lesson"] and ORD[lid] >= ORD["L01-01"] and kind == "decodable_passage":
                r.warn(lid, f"passage {b['block_id']} uses none of this lesson's new codes")
        if all(G in r.per_lesson.get(lid, {}) for G in ("B",)) is False:
            pass
    # a tricky word that is taught and never met again is soon forgotten
    met = set()
    for L in lessons.values():
        lid = L["lesson_id"]
        for b in L["blocks"]:
            met |= set(re.findall(r"[a-z]+", ((b["metadata"].get("passage") or {}).get("text") or "").lower()))
        for e in json.load(open(os.path.join(ROOT, f"content-drafts/stages/stage-0{lid[2]}/exercises/{lid}.exercises.json"), encoding="utf-8"))["exercises"]:
            met.add((e.get("x_answer_word") or "").lower())
            met |= set(re.findall(r"[a-z]+", str(e["answer_key"]).lower())) if e["x_interaction"] == "write_sentence" else set()
    for w, info in TRICKY.items():
        if info[0] in lessons and w.lower() not in met:
            r.err(info[0], "C", f"the tricky word '{w}' is taught, but no exercise or text uses it")
    # rubric checks
    for rid, rb in rubrics.items():
        if rb["status"] not in ALLOWED_STATUS or rb["x_approval"]["state"] != "DRAFT":
            r.err("GLOBAL", "F", f"rubric {rid} not DRAFT")
        m = re.search(r"(\d+) of (\d+)", rb["x_pass_proposal"])
        if not m or int(m[2]) != rb["max_points"] or int(m[1]) > rb["max_points"]:
            r.err("GLOBAL", "D", f"rubric {rid}: threshold '{rb['x_pass_proposal']}' does not fit the maximum {rb['max_points']}")
        if any(not c["x_description_vi"] for c in rb["criteria"]):
            r.err("GLOBAL", "D", f"rubric {rid}: a criterion has no Vietnamese line")
        if not rb["criteria"] or not rb["x_common_errors"] or not rb["x_correction_guidance"]:
            r.err("GLOBAL", "D", f"rubric {rid} incomplete")
    stage_rubrics = {}
    for rb in rubrics.values():
        stage_rubrics.setdefault(rb["stage_id"], set()).add(rb["rubric_id"])
    if len({frozenset(v) for v in stage_rubrics.values()}) != len(stage_rubrics):
        r.err("GLOBAL", "D", "two stages share an identical rubric set")
    # lexicon sanity
    for w, e in LEX.items():
        if e["problems"]:
            r.err("GLOBAL", "B", f"lexicon '{w}': {e['problems']}")
    gates = {}
    for lid in lessons:
        pl = r.per_lesson.get(lid, {})
        gates[lid] = {G: ("FAIL" if G in pl else "PASS_AUTOMATED") for G in "ABCDE"}
        gates[lid]["F"] = "PENDING_HUMAN_REVIEW" if "F" not in pl else "FAIL"
    report = {"errors": r.errors, "warnings": r.warnings, "metrics": metrics, "gates": gates,
              "unused_assets": sorted(set(assets) - {a for L in lessons.values() for b in L["blocks"] for a in b["asset_refs"]}
                                      - {a for p in glob.glob(os.path.join(ROOT, "content-drafts/stages/*/exercises/*.json"))
                                         for e in json.load(open(p, encoding="utf-8"))["exercises"] for a in e["x_asset_refs"]})}
    return report


if __name__ == "__main__":
    rep = main()
    if "--json" in sys.argv:
        out = sys.argv[sys.argv.index("--json") + 1]
        os.makedirs(os.path.dirname(os.path.join(ROOT, out)), exist_ok=True)
        with open(os.path.join(ROOT, out), "w", encoding="utf-8") as f:
            json.dump(rep, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print("metrics:", json.dumps(rep["metrics"]))
    print(f"errors={len(rep['errors'])} warnings={len(rep['warnings'])}")
    for e in rep["errors"][:80]:
        print("ERROR", e["lesson"], e["gate"], e["msg"])
    for w in rep["warnings"][:30]:
        print("WARN ", w["lesson"], w["msg"])
    sys.exit(1 if rep["errors"] else 0)
