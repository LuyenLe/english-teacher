# apps/learn
The full learning app: 96 draft lessons (Stage 00 to 07), stories, a film after every lesson, review and a corner for grown-ups. Plain HTML, CSS and JavaScript; no build step for the page. **Draft: not reviewed by an expert, machine voices.** Decisions: `docs/decisions/DR-005-learning-app.md`.

| Part | Where |
|---|---|
| Lessons, one text file per stage | `content/s00.txt` … `s07.txt` |
| Meanings and pictures of words, mouth tips, narrator lines | `content/words.txt`, `tips.json`, `prompts.json`, `say.txt` |
| Letter-sound order and word splitting | `tools/phon.py` |
| Check that children only read letters they were taught | `python tools/course.py` |
| Text to `data/*.json` and the list of clips | `python tools/build.py` (`data/lessons.json`, `course.json`, `clips.json`) |
| Machine voices with automatic listening checks, then one sound file per lesson | `python tools/audio.py make MODELS CACHE i/n`, `… fix …`, `… pack CACHE` |
| Page | `index.html`, `css/`, `js/core.js` (progress, sound), `scene.js` (characters, stage), `activities.js`, `app.js` |

Run: `python3 -m http.server -d apps/learn 8123`. Never edit `data/` or `audio/` by hand.

Tests: `node test/run.cjs http://localhost:8123/ 1/4` plays every fourth lesson at high speed as a perfect child and reports missing sound, dead ends and overflow. `node test/real.cjs http://localhost:8123/ L01-01 0 out` plays one session at real speed.

`node test/flow.cjs URL` checks first visit, leaving and resuming, review, films, books and moving progress. `node test/mic.cjs URL` checks reading into the microphone with a pretend recogniser. A page may hold 512 files, so `build.py` puts the 150 smallest pictures into `data/pics.json`; those files need not be uploaded one by one.
