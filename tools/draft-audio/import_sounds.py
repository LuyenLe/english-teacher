#!/usr/bin/env python3
"""Put MACHINE-made sound files into the draft lessons, for the preview only. A person's recordings go through tools/recording/takes.py.

Put WAV/MP3/M4A files in one folder, named after the slot in lower case: aud-ph-s.wav, aud-ph-sh.wav, aud-wd-ship.wav ...
(slots and what to say: content-drafts/assets-manifest/audio.json). Then:
  python3 tools/draft-audio/import_sounds.py DIR --creator "Tool and model" --source "Machine voice ..." --license "Licence of the model"
  npm run draft:content && npm run draft:build
An optional DIR/evidence.json {slot: {...}} is stored with the file. The files stay DRAFT and can never become official sound (DR-002).
Needs ffmpeg.
"""
import argparse, glob, hashlib, json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ap = argparse.ArgumentParser(); ap.add_argument("dir")
for x in ("creator", "source", "license"):
    ap.add_argument("--" + x, required=True)
o = ap.parse_args()
slots = {a["asset_id"].lower(): a for a in json.load(open(f"{ROOT}/content-drafts/assets-manifest/audio.json", encoding="utf-8"))["assets"]}
path = f"{ROOT}/content-drafts/audio/index.json"; index = json.load(open(path, encoding="utf-8"))
ev = json.load(open(f"{o.dir}/evidence.json", encoding="utf-8")) if os.path.exists(f"{o.dir}/evidence.json") else {}
n = 0
for f in sorted(glob.glob(f"{o.dir}/*.*")):
    slot, ext = os.path.splitext(os.path.basename(f))
    if ext.lower() not in (".wav", ".mp3", ".m4a"):
        continue
    if slot not in slots:
        sys.exit(f"{f}: no slot named {slot}")
    if index["files"].get(slots[slot]["asset_id"], {}).get("provenance", {}).get("voice") == "human":
        sys.exit(f"{slot}: a person's recording is there already; not replaced")
    a = slots[slot]; uri = f"audio/{slot}.mp3"; out = f"{ROOT}/content-drafts/{uri}"
    # Cut silence at both ends, even out loudness, leave a short tail so that the end of a stop is not swallowed.
    trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af", f"{trim},adelay=40,apad=pad_dur=0.12,dynaudnorm=f=150:m=6:p=0.7", "-ar", "24000", "-ac", "1", "-b:a", "48k", "-map_metadata", "-1", out], check=True)
    ms = int(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], capture_output=True, text=True, check=True).stdout) * 1000)
    index["files"][a["asset_id"]] = {"uri": uri, "script": a["x_script_or_description"], "source": o.source, "creator": o.creator, "license": o.license, "version": "0.1.0-draft",
                                     "ms": ms, "sha256": hashlib.sha256(open(out, "rb").read()).hexdigest(), "auto_check": ev.get(slot, {"passed": None, "note": "not checked by machine"})}
    index["failed"].pop(a["asset_id"], None); n += 1
index["files"] = dict(sorted(index["files"].items()))
json.dump(index, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"imported {n} files")
