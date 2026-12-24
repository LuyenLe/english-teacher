#!/usr/bin/env python3
"""Checks a person's recordings of the letter sounds, and puts the reviewed ones into the lessons.

  python3 tools/recording/takes.py check  DIR
  python3 tools/recording/takes.py import DIR --review DIR/expert_review_sheet.csv --rights DIR/rights.json

DIR holds the raw WAV files, named as in docs/audio/RECORDING_SCRIPT_26_SOUNDS.md. Keep DIR, the contract and all names OUTSIDE this public repository.
check   reads format, level, noise, length and voicing. It finds technical faults and likely added vowels; it does not decide that a sound is right.
import  takes a sound only when an independent phonics expert passed it AND the rights are confirmed (CEO decision DR-002).
        The files stay DRAFT: approving them for the official app is a separate step by the person in charge.
Needs numpy; import also needs ffmpeg.
"""
import argparse, csv, hashlib, json, os, re, subprocess, sys, tempfile, wave

import numpy as np

from kit import CRITERIA
from sounds import ROOT, table

CODE = re.compile(r"^[A-Z0-9][A-Z0-9-]{2,}$")   # a code such as US-VOICE-01, so that no name gets into the repository
RIGHTS = ("commercial_use", "editing", "distribution")


def read(path):
    with wave.open(path) as w:
        n, width, rate, ch = w.getnframes(), w.getsampwidth(), w.getframerate(), w.getnchannels(); raw = np.frombuffer(w.readframes(n), np.uint8)
    if width == 3:
        b = raw.reshape(-1, 3).astype(np.int32); x = ((b[:, 0] | b[:, 1] << 8 | b[:, 2] << 16) ^ 0x800000) - 0x800000; x = x / 2 ** 23
    elif width == 2:
        x = raw.view("<i2") / 2 ** 15
    else:
        x = raw.view("<i4") / 2 ** 31 if width == 4 else (raw.astype(float) - 128) / 128
    return x.reshape(-1, ch).mean(1), rate, width * 8, ch


def db(x):
    return 20 * np.log10(max(float(x), 1e-9))


def frames(x, rate, ms=10):
    n = int(rate * ms / 1000); k = len(x) // n
    return np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) if k else np.zeros(1)


def span(x, rate):
    """First and last sample of the sound itself: louder than the room by 12 dB and louder than -55 dBFS."""
    e = frames(x, rate); room = np.percentile(e, 10); on = np.where(e > max(room * 4, 10 ** (-55 / 20)))[0]
    n = int(rate * 0.01)
    return (on[0] * n, (on[-1] + 1) * n, room) if len(on) else (0, 0, room)


def voiced_ms(x, rate):
    """How long the vocal cords are heard (a repeating wave between 75 and 400 Hz)."""
    hop, win = int(rate * 0.01), int(rate * 0.03); total = 0; top = np.abs(x).max() or 1
    for i in range(0, max(len(x) - win, 0), hop):
        f = x[i:i + win]; f = f - f.mean()
        if np.sqrt((f ** 2).mean()) < top * 0.03:
            continue
        spec = np.fft.rfft(f, 2 * win); ac = np.fft.irfft(np.abs(spec) ** 2)[:win]
        if ac[0] > 0 and (ac[int(rate / 400):int(rate / 75)] / ac[0]).max() > 0.5:
            total += 10
    return total


def look(path, row, kind):
    """-> (faults that need a new take, points for the expert to listen to, numbers)."""
    try:
        x, rate, bits, ch = read(path)
    except (wave.Error, EOFError) as e:
        return [f"not a readable WAV file ({e})"], [], {}
    bad, hear = [], []
    if rate < 44100: bad.append(f"{rate} Hz, needs 48000")
    if bits < 24: hear.append(f"{bits}-bit, 24 was asked")
    if ch != 1: hear.append("stereo, mono was asked")
    a, b, room = span(x, rate); peak = np.abs(x).max() if len(x) else 0; ms = int((b - a) / rate * 1000)
    if not ms:
        return bad + ["no sound found"], hear, {}
    if (np.abs(x) > 0.999).sum() > 2 or db(peak) > -0.5: bad.append("clipped")
    elif db(peak) > -3: hear.append(f"loud, peak {db(peak):.0f} dBFS")
    if db(peak) < -30: bad.append(f"too quiet, peak {db(peak):.0f} dBFS")
    if db(room) > -50: bad.append(f"noisy room, {db(room):.0f} dBFS")
    elif db(room) > -60: hear.append(f"room noise {db(room):.0f} dBFS")
    if a < rate * 0.1 or len(x) - b < rate * 0.1: bad.append("the sound touches the start or the end of the file")
    v = voiced_ms(x[a:b], rate)
    if kind == "t":
        if ms < row["min_ms"]: hear.append(f"short: {ms} ms")
        if ms > row["max_ms"]: hear.append(f"long: {ms} ms, the plan says at most {row['max_ms']}")
    if kind == "h" and ms < 1000: hear.append(f"long take is only {ms} ms")
    if kind != "w":
        if not row["voiced"] and v >= 40: hear.append(f"voice for {v} ms in a sound without voice: added vowel?")
        if row["voiced"] and v < 20: hear.append("no voice heard in a sound that needs it")
        if row["group"] in ("stop", "affricate", "glide") and row["voiced"] and v > 150: hear.append(f"voice for {v} ms: added vowel?")
    return bad, hear, {"ms": ms, "voiced_ms": v, "peak_db": round(db(peak), 1), "room_db": round(db(room), 1)}


def check(d):
    out, faults = [], 0
    for r in table():
        for kind, n in (("t", 5), ("h", 3 if r["held"] else 0), ("w", 1)):
            for i in range(1, n + 1):
                f = f"{r['slot']}_{kind}{i}.wav"; p = os.path.join(d, f)
                bad, hear, num = look(p, r, kind) if os.path.exists(p) else (["missing"], [], {})
                faults += bool(bad); out.append([f, "record again" if bad else "listen" if hear else "ok", "; ".join(bad + hear), *(num.get(k, "") for k in ("ms", "voiced_ms", "peak_db", "room_db"))])
    known = {x[0] for x in out} | {"room.wav"}
    extra = sorted(f for f in os.listdir(d) if f.lower().endswith(".wav") and f not in known)
    with open(os.path.join(d, "check_report.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["file", "result", "why", "ms", "voiced_ms", "peak_db", "room_db"]); w.writerows(out)
    for x in out:
        if x[1] != "ok": print(f"{x[1]:13} {x[0]:20} {x[2]}")
    for f in extra: print(f"{'not expected':13} {f}")
    print(f"{len(out)} files expected: {sum(x[1] == 'ok' for x in out)} ok, {sum(x[1] == 'listen' for x in out)} to listen to, {faults} to record again. Report: check_report.csv")
    return faults


def cleared(rights_path):
    r = json.load(open(rights_path, encoding="utf-8")); wrong = [k for k in RIGHTS if r.get(k) is not True]
    if wrong: sys.exit("rights not confirmed: " + ", ".join(wrong) + ". Nothing was imported.")
    for k in ("ref", "speaker"):
        if not CODE.match(str(r.get(k, ""))): sys.exit(f"rights file: '{k}' must be a code in capitals such as US-VOICE-01, not a name. Nothing was imported.")
    return r


def passed(row, speaker):
    """Why this row can not be imported, or None."""
    no = [c for c in CRITERIA if row[c].strip().lower() != "yes"]
    if row["decision"].strip().lower() != "pass": return "not passed by the expert"
    if no: return "passed, but these checks are not 'yes': " + ", ".join(no)
    if not CODE.match(row["reviewer_code"].strip()): return "no reviewer code"
    if row["reviewer_code"].strip() == speaker: return "the speaker can not review their own recording"
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", row["review_date"].strip()): return "review date must look like 2027-01-31"
    if not re.fullmatch(r"[th]\d", row["chosen_take"].strip()): return "no chosen take"


def finish(src, out):
    """Cut, short fades, one steady gain. No filter that could change the sound."""
    x, rate, _, _ = read(src); a, b, _ = span(x, rate); a, b = max(0, a - int(rate * .015)), min(len(x), b + int(rate * .04)); y = x[a:b].copy()
    n = int(rate * .005); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); y *= 10 ** (-6 / 20) / np.abs(y).max()
    y = np.concatenate([np.zeros(int(rate * .04)), y, np.zeros(int(rate * .12))])
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        with wave.open(t.name, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes((y * 32767).astype("<i2").tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", t.name, "-ar", "44100", "-ac", "1", "-b:a", "96k", "-map_metadata", "-1", out], check=True)
    return int(len(y) / rate * 1000)


def bring_in(d, review, rights_path, root=ROOT):
    r = cleared(rights_path); rows = {x["slot"]: x for x in table()}
    slots = {a["asset_id"].lower(): a for a in json.load(open(f"{root}/content-drafts/assets-manifest/audio.json", encoding="utf-8"))["assets"]}
    path = f"{root}/content-drafts/audio/index.json"; index = json.load(open(path, encoding="utf-8")); done, left = [], []
    for x in csv.DictReader(open(review, encoding="utf-8-sig")):
        s = x["slot"]; why = "not one of the 26 sounds" if s not in rows else passed(x, r["speaker"]); src = os.path.join(d, f"{s}_{x['chosen_take'].strip()}.wav")
        if not why and not os.path.exists(src): why = f"{os.path.basename(src)} is not there"
        if not why:
            bad, hear, num = look(src, rows[s], x["chosen_take"].strip()[0]); why = "; ".join(bad) or None
        if why:
            left.append(f"{s}: {why}"); continue
        a = slots[s]; uri = f"audio/{s}.mp3"; out = f"{root}/content-drafts/{uri}"; ms = finish(src, out)
        index["files"][a["asset_id"]] = {"uri": uri, "script": a["x_script_or_description"], "source": "Recorded for this project by a native en-US speaker with early phonics teaching experience", "creator": r["speaker"],
            "license": f"Commercial use, editing and distribution confirmed, see {r['ref']}", "version": "0.2.0-draft", "ms": ms, "sha256": hashlib.sha256(open(out, "rb").read()).hexdigest(),
            "auto_check": {"passed": True, "take": x["chosen_take"].strip(), "points_to_hear": hear, **num},
            "provenance": {"voice": "human", "speaker": r["speaker"], "rights": {"ref": r["ref"], **{k: True for k in RIGHTS}},
                           "expert_review": {"reviewer": x["reviewer_code"].strip(), "date": x["review_date"].strip(), "passed": True}}}
        index["failed"].pop(a["asset_id"], None); done.append(s)
    if done:
        index["files"] = dict(sorted(index["files"].items())); json.dump(index, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"imported {len(done)} of 26 as DRAFT"); [print("left out  " + x) for x in left]
    return done, left


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("what", choices=("check", "import")); ap.add_argument("dir"); ap.add_argument("--review"); ap.add_argument("--rights"); o = ap.parse_args()
    if o.what == "check":
        sys.exit(1 if check(o.dir) else 0)
    if not o.review or not o.rights:
        ap.error("import needs --review and --rights")
    bring_in(o.dir, o.review, o.rights)
