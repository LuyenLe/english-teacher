#!/usr/bin/env python3
"""Writes the recording kit in docs/audio/ from the lesson data. Run it again when the lessons change; do not edit the output by hand.

  python3 tools/recording/kit.py [--check]     --check fails when a file in docs/audio/ is out of date
"""
import csv, io, json, os, re, sys

from sounds import HARD_TO_ISOLATE, ROOT, table

OUT = os.path.join(ROOT, "docs", "audio")
CRITERIA = ["correct_sound", "not_letter_name", "no_added_vowel", "en_us", "clean_recording"]


def sheet(header, rows):
    f = io.StringIO(); w = csv.writer(f, lineterminator="\n"); w.writerow(header); w.writerows(rows)
    return f.getvalue()


def script(rows):
    o = ["# Recording script: 26 letter sounds (American English)", "",
         "Made by `tools/recording/kit.py` from the lesson data. Decision: `docs/decisions/DR-002-official-letter-sound-audio.md`. Lengths are a proposal; the phonics expert may change them before the session.", "",
         "## Read this first", "",
         "These clips teach children who cannot read yet. A child hears one sound, then joins sounds to read a word: s, a, t, sat. If a clip says \"suh, a, tuh\", the child reads \"suh-a-tuh\" and cannot find the word.", "",
         "1. **Say the sound, not the letter's name.** The letter s is called \"ess\". Its sound is \"ssss\". We need the sound.",
         "2. **No added vowel.** Say /t/, not \"tuh\". Say /m/ as \"mmmm\", not \"muh\".",
         "3. **General American.** Your natural voice: warm, calm, not sing-song, not acted.",
         "4. **Even pitch.** Do not go up as if asking a question.",
         "5. **Same distance, same loudness** for all 26. Record all of them in one session, in one room.", "",
         f"The sounds of {', '.join(HARD_TO_ISOLATE)} need your voice, so a trace of vowel is hard to avoid. Make it as short as you can. The expert chooses the best take.", "",
         "This is not the alphabet. c, k and ck share one sound, so it is recorded once. The letter q is not in these lessons. sh and ch are two letters each but one sound. x is two sounds said together.", "",
         "## What to record for each sound", "",
         "Leave one second of silence before and after every take.", "",
         "| Take | File name (example for s) | What |", "|---|---|---|",
         "| Normal, 5 times | `aud-ph-s_t1.wav` to `aud-ph-s_t5.wav` | The sound as described below |",
         "| Long, 3 times, only where the table says so | `aud-ph-s_h1.wav` to `aud-ph-s_h3.wav` | The same sound held for about 1.5 seconds |",
         "| Model word, once | `aud-ph-s_w1.wav` | The word in the table. It helps the expert compare; it is not used in the app |", "",
         "## The 26 sounds, in teaching order", "",
         "| # | Letters | IPA | Say | Model word | How | NOT the letter name | Common mistake | Long take |", "|---|---|---|---|---|---|---|---|---|"]
    for n, r in enumerate(rows, 1):
        o.append(f"| {n} | {', '.join(r['played_for'])} | {r['ipa']} | {r['model']} | {r['keyword']} | {r['how']} | {r['not_name']} | {r['wrong']} | {'yes' if r['held'] else 'no'} |")
    o += ["", "## Mouth position", "", "| Sound | Position |", "|---|---|"] + [f"| {r['letter']} {r['ipa']} | {r['mouth']} |" for r in rows]
    o += ["", "## Technical", "", "- WAV, 48 kHz, 24-bit, mono. Quiet, dry room, no music, no effects.", "- Peaks between -12 and -3 dBFS. Never clipped. Room noise below -60 dBFS.",
          "- Do not add noise reduction, compression, EQ or normalising. Send the raw takes; we cut and level them.",
          "- Pop filter for p, t, k, b, f, h. Keep breaths out of the takes.", "- Send also 10 seconds of the empty room: `room.wav`.", "",
          "## Audition, before booking", "", "Record three takes each of t, b, i, e, r and sh. They show quickly whether a voice can say pure sounds. The phonics expert listens before anyone is booked.", ""]
    return "\n".join(o)


def guide(rows):
    return "\n".join(["# Expert review: 26 letter sounds", "",
        "Made by `tools/recording/kit.py`. For an independent phonics specialist. You must not be the person who recorded the sounds or an employee of the studio.", "",
        "## What to do", "",
        "1. Use headphones. Listen to every take with the script beside you (`RECORDING_SCRIPT_26_SOUNDS.md`).",
        "2. Fill in `expert_review_sheet.csv`, one row for each sound. Write `yes` or `no` in each check.",
        "3. Name the best take in `chosen_take`, for example `t3`.",
        "4. Write `pass` in `decision` only when all five checks are `yes`. Otherwise write `record_again` and say why in `note`.",
        "5. Use the reviewer code you were given. Do not write your name in the sheet: this repository is public.", "",
        "## The five checks", "",
        "| Column | Question |", "|---|---|",
        "| correct_sound | Is it the sound in the script, clearly enough for a beginner to tell it from similar sounds? |",
        "| not_letter_name | Is it the sound, and not the name of the letter? |",
        "| no_added_vowel | Is there no vowel after a consonant (no \"tuh\", \"muh\")? For b, d, g, j, w and y: is any trace so short that a child still blends correctly? |",
        "| en_us | Is it General American? |",
        "| clean_recording | No click, breath, echo, noise or cut-off end? |", "",
        "## Pairs to compare side by side", "",
        "i and e, e and a, a and u, o and u, s and z, f and v, sh and ch, ch and j, p and b, t and d, k and g, m and n, r and w, l and r.", "",
        "Then play them as the app does: s, a, t, sat. Do the sounds lead to the word?", "",
        "## Please also decide", "",
        "- Are the lengths in the script right for five- and six-year-olds?", "- Should the app play the normal take or the long take when it joins sounds?", "- Is /ɑ/ for o the right choice, as in *on* and *hot*?", ""])


def files():
    rows = table()
    a = json.load(open(os.path.join(ROOT, "content-drafts", "assets-manifest", "audio.json"), encoding="utf-8"))["assets"]
    lines = []
    for x in a:
        if x["x_kind"] == "phoneme":
            continue
        m = re.search(r'"(.+)"', x["x_script_or_description"], re.S)
        lines.append([x["asset_id"].lower(), x["x_kind"], m[1] if m else x["target"], "" if m else x["x_script_or_description"], " ".join(x["x_used_by"])])
    order = ["letter_name", "rime", "word", "sentence", "passage_narration", "instruction"]
    lines.sort(key=lambda r: (order.index(r[1]), r[4], r[0]))
    return {
        "RECORDING_SCRIPT_26_SOUNDS.md": script(rows),
        "EXPERT_REVIEW_GUIDE.md": guide(rows),
        "recording_sheet_26_sounds.csv": sheet(["number", "file_name", "letters", "ipa", "say", "model_word", "not_the_letter_name", "common_mistake", "normal_takes", "long_takes", "shortest_ms", "longest_ms", "done"],
            [[n, r["slot"], " ".join(r["played_for"]), r["ipa"], r["model"], r["keyword"], r["not_name"], r["wrong"], 5, 3 if r["held"] else 0, r["min_ms"], r["max_ms"], ""] for n, r in enumerate(rows, 1)]),
        "expert_review_sheet.csv": sheet(["slot", "letters", "ipa", "chosen_take", *CRITERIA, "decision", "reviewer_code", "review_date", "note"],
            [[r["slot"], " ".join(r["played_for"]), r["ipa"]] + [""] * (len(CRITERIA) + 5) for r in rows]),
        "later_lines.csv": sheet(["file_name", "kind", "text", "how_to_say", "lessons"], lines),
    }


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); old = []
    for name, text in files().items():
        p = os.path.join(OUT, name); now = open(p, encoding="utf-8").read() if os.path.exists(p) else None
        if now != text:
            old.append(name)
            if "--check" not in sys.argv:
                open(p, "w", encoding="utf-8").write(text)
    if "--check" in sys.argv and old:
        sys.exit("out of date, run tools/recording/kit.py: " + ", ".join(old))
    print("recording kit is up to date" if not old else "wrote " + ", ".join(old))
