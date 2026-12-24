"""python3 tools/recording/test_takes.py    Made-up signals stand in for a voice; no real recording is needed."""
import csv, io, json, os, shutil, sys, tempfile, unittest, wave
from contextlib import redirect_stdout

import numpy as np

import takes
from kit import CRITERIA, files
from sounds import ROOT, table

R = 48000
rng = np.random.default_rng(1)
hiss = lambda ms: rng.normal(0, .08, int(R * ms / 1000))
def tone(ms):  # a voice-like wave: 150 Hz with overtones
    t = np.arange(int(R * ms / 1000)) / R; return sum(np.sin(2 * np.pi * 150 * k * t) / k for k in range(1, 12)) * .15
def save(path, x, gain=1.0):
    room = rng.normal(0, 1e-4, R // 2); y = np.concatenate([room, x * gain + rng.normal(0, 1e-4, len(x)), room]); y = (np.clip(y, -1, 1) * (2 ** 23 - 1)).astype(np.int32)
    b = np.stack([y & 255, y >> 8 & 255, y >> 16 & 255], 1).astype(np.uint8).tobytes()
    with wave.open(path, "wb") as w: w.setnchannels(1); w.setsampwidth(3); w.setframerate(R); w.writeframes(b)
def quiet(f, *a, **k):
    with redirect_stdout(io.StringIO()): return f(*a, **k)
ROW = {r["letter"]: r for r in table()}


class Takes(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp(); self.root = tempfile.mkdtemp(); shutil.copytree(f"{ROOT}/content-drafts/assets-manifest", f"{self.root}/content-drafts/assets-manifest")
        os.makedirs(f"{self.root}/content-drafts/audio"); shutil.copy(f"{ROOT}/content-drafts/audio/index.json", f"{self.root}/content-drafts/audio/index.json")
    def tearDown(self):
        shutil.rmtree(self.d); shutil.rmtree(self.root)
    def one(self, letter, x, kind="t", **k):
        p = f"{self.d}/x.wav"; save(p, x, **k); return takes.look(p, ROW[letter], kind)

    def test_clean_take(self):
        bad, hear, num = self.one("s", hiss(700)); self.assertEqual((bad, hear), ([], [])); self.assertAlmostEqual(num["ms"], 700, delta=30)
        self.assertEqual(self.one("m", tone(700))[:2], ([], []))
    def test_added_vowel_is_pointed_out(self):
        self.assertIn("added vowel", " ".join(self.one("s", np.concatenate([hiss(400), tone(200)]))[1]))
        self.assertIn("added vowel", " ".join(self.one("t", np.concatenate([hiss(40), tone(180)]))[1]))
        self.assertIn("added vowel", " ".join(self.one("b", tone(250))[1]))
        self.assertIn("no voice", " ".join(self.one("z", hiss(600))[1]))
    def test_technical_faults(self):
        self.assertIn("clipped", self.one("m", tone(700), gain=9)[0])
        self.assertIn("too quiet", " ".join(self.one("s", hiss(700), gain=.03)[0]))
    def test_missing_files_are_faults(self):
        self.assertEqual(quiet(takes.check, self.d), 26 * 5 + 3 * sum(r["held"] for r in table()) + 26)

    def bring(self, rights=None, **row):
        save(f"{self.d}/aud-ph-s_t2.wav", hiss(700)); sheet = f"{self.d}/r.csv"; rp = f"{self.d}/rights.json"
        rows = list(csv.DictReader(io.StringIO(files()["expert_review_sheet.csv"])))
        for r in rows:
            if r["slot"] == "aud-ph-s": r.update({**{c: "yes" for c in CRITERIA}, "decision": "pass", "chosen_take": "t2", "reviewer_code": "PHONICS-01", "review_date": "2027-01-31", **row})
        with open(sheet, "w", newline="") as f: w = csv.DictWriter(f, rows[0]); w.writeheader(); w.writerows(rows)
        json.dump({"ref": "RIGHTS-001", "speaker": "US-VOICE-01", "commercial_use": True, "editing": True, "distribution": True, **(rights or {})}, open(rp, "w"))
        return quiet(takes.bring_in, self.d, sheet, rp, self.root)
    def test_only_reviewed_sounds_come_in_and_stay_draft(self):
        done, left = self.bring(); self.assertEqual(done, ["aud-ph-s"]); self.assertEqual(len(left), 25)
        rec = json.load(open(f"{self.root}/content-drafts/audio/index.json"))["files"]["AUD-PH-s"]
        self.assertEqual(rec["provenance"]["voice"], "human"); self.assertIn("draft", rec["version"]); self.assertTrue(os.path.getsize(f"{self.root}/content-drafts/audio/aud-ph-s.mp3") > 1000)
    def test_refusals(self):
        self.assertEqual(self.bring(no_added_vowel="no")[0], []); self.assertEqual(self.bring(decision="record_again")[0], [])
        self.assertEqual(self.bring(reviewer_code="US-VOICE-01")[0], []); self.assertEqual(self.bring(chosen_take="t5")[0], [])
        for bad in ({"distribution": False}, {"commercial_use": "yes"}, {"speaker": "Jane Doe"}):
            with self.assertRaises(SystemExit): self.bring(rights=bad)


if __name__ == "__main__":
    unittest.main(verbosity=1, warnings="ignore")
