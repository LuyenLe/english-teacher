#!/usr/bin/env python3
"""Generate content-drafts/*.json from the authoring modules. Usage: python3 build.py [--check]

--check : do not write; exit 1 if any generated file differs from what is on disk
          (guards against hand-editing generated JSON).
All output is status "draft". This script never approves or publishes anything.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import lib
from lib import *
from gpc_data import GPCS, TRICKY, PUNCT, LESSON_ORDER
from gpc_check import lexicon_json, LEX
from letters import FORMATION
from letterforms import STROKES
import stage00, stage01, stage02
import curriculum_map
from adult_vi import MISSING

STAGE_DIRS = {"S00": "stage-00", "S01": "stage-01", "S02": "stage-02"}


def main(check=False):
    lessons = stage00.build() + stage01.build() + stage02.build()
    out = {}

    def put(path, obj):
        out[path] = json.dumps(obj, ensure_ascii=False, indent=2) + "\n"

    for L in lessons:
        d = L.out()
        sd = STAGE_DIRS[L.stage_id]
        put(f"content-drafts/stages/{sd}/lessons/{L.lid}.json", d)
        put(f"content-drafts/stages/{sd}/exercises/{L.lid}.exercises.json",
            {"lesson_id": L.lid, "content_version": CONTENT_VERSION, "exercises": L.exercises})

    # stages (Spec section 7: Stage entity)
    stages = curriculum_map.stage_entities(lessons)
    put("content-drafts/curriculum-map/stages.json", {"curriculum_version": CURRICULUM_VERSION, "stages": stages})
    put("content-drafts/curriculum-map/curriculum_map.json", curriculum_map.MAP)
    put("content-drafts/curriculum-map/gpc_progression.json", {
        "status": "draft", "origin": AUTHORING_NOTE, "locale": "en-US",
        "order_basis": "AUTHORING RECOMMENDATION modelled on common systematic synthetic phonics practice; not copied from one programme; not yet checked by a literacy expert.",
        "lesson_order": LESSON_ORDER,
        "gpcs": GPCS,
        "tricky_words": [{"word": w, "taught_in": v[0], "pronunciation": v[1], "irregular_part": v[2]} for w, v in TRICKY.items()],
        "punctuation": [{"mark": m, "taught_in": l} for m, l in PUNCT.items()],
        "planned_not_authored": curriculum_map.PLANNED_GPC,
    })
    put("content-drafts/curriculum-map/lexicon.json", {"status": "draft", "note": "Decodable word bank with grapheme-phoneme segmentation; decodable_from = first lesson in which every code is taught.", "words": lexicon_json(),
        "sound_slots": {w: [{"g": g, "audio": phoneme_id(g, p)} for g, p in x["pairs"]] for w, x in sorted(LEX.items())}})
    put("content-drafts/curriculum-map/letter_formation.json", {"status": "draft", "style": "PROPOSAL: plain vertical print; style is an open PO decision", "lowercase": FORMATION,
        "strokes": {k: {"width": w, "paths": d} for k, (w, d) in STROKES.items()}})
    put("content-drafts/curriculum-map/skill_tags.json", {"skill_tags": {k: v for k, v in sorted(SKILLS.items())}})
    # assets
    for w in PICTURES:
        a_obj(w)
    for aid, a in ASSETS.items():
        if aid in DRAWN:
            out["content-drafts/" + a["uri"]] = DRAWN[aid] + "\n"
    assets = sorted(ASSETS.values(), key=lambda a: a["asset_id"])
    put("content-drafts/assets-manifest/audio.json", {"status": "MISSING = no file; DRAFT = machine voice, not heard or approved by a person", "assets": [a for a in assets if a["asset_type"] == "audio"]})
    put("content-drafts/assets-manifest/images.json", {"status": "MISSING = no file; DRAFT = own drawing, not approved", "assets": [a for a in assets if a["asset_type"] == "image"]})
    put("content-drafts/rubrics/rubrics.json", {"status": "draft", "rubrics": [RUBRICS[k] for k in sorted(RUBRICS)]})

    for text in sorted(MISSING):
        print("NO VIETNAMESE LINE:", text)
    if MISSING:
        sys.exit(1)
    changed = []
    for rel, text in out.items():
        full = os.path.join(ROOT, rel)
        if check:
            if not os.path.exists(full) or open(full, encoding="utf-8").read() != text:
                changed.append(rel)
        else:
            os.makedirs(os.path.dirname(full), exist_ok=True)
            with open(full, "w", encoding="utf-8") as f:
                f.write(text)
    print(f"{'checked' if check else 'wrote'} {len(out)} files; lessons={len(lessons)} "
          f"exercises={sum(len(L.exercises) for L in lessons)} assets={len(assets)} rubrics={len(RUBRICS)}")
    if changed:
        print("OUT OF SYNC:", *changed, sep="\n  ")
        sys.exit(1)


if __name__ == "__main__":
    main("--check" in sys.argv)
