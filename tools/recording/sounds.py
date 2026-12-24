"""The 26 letter SOUNDS the lessons need, as instructions for a voice artist. One source for the script, the sheets and the checks.

Lengths are a PROPOSAL (CEO decision DR-002 asks for pure sounds; the phonics expert may change the numbers here).
letters, keywords and mouth cues come from the lesson data (tools/content-authoring/gpc_data.py).
"""
import os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "content-authoring"))
from gpc_data import GPCS  # noqa: E402

# group: (shortest ms, longest ms of the finished clip, can it be held, how to say it)
GROUPS = {
    "held": (350, 1200, True, "Hold it steady for a little under one second. Keep the pitch flat. Stop cleanly."),
    "vowel": (250, 900, True, "Short vowel, steady, about half a second. No glide into another vowel at the end."),
    "stop": (30, 300, False, "Very short. One small pop, then silence. Do not hold it and do not add a vowel."),
    "affricate": (60, 400, False, "One quick sound. Do not hold it and do not add a vowel."),
    "glide": (50, 350, False, "As short as you can make it. Stop before a vowel starts."),
    "blend": (150, 700, False, "Two sounds run together, with nothing between them and nothing after."),
}
# slot: (group, uses the voice, plain-English model, letter NAME that must not be said, the usual mistake)
SOUNDS = {
    "s": ("held", False, "ssss, the hiss in sat", "ess", "'suh', or a buzzing zzz"),
    "a": ("vowel", True, "the first sound of at", "ay", "'ay' or 'ah'"),
    "t": ("stop", False, "the first sound of tap", "tee", "'tuh'"),
    "p": ("stop", False, "the first sound of pat", "pee", "'puh'"),
    "i": ("vowel", True, "the middle sound of sit", "eye", "'ee' as in seat"),
    "n": ("held", True, "nnnn, the first sound of nap", "en", "'nuh'"),
    "m": ("held", True, "mmmm, the first sound of map", "em", "'muh'"),
    "d": ("stop", True, "the first sound of dad", "dee", "'duh'"),
    "g": ("stop", True, "the first sound of got", "jee", "'guh', or the j sound of gem"),
    "o": ("vowel", True, "the first sound of on, as in hot", "oh", "'oh', or a rounded 'aw'"),
    "k": ("stop", False, "the first sound of kid and of cat", "kay (and see, the name of c)", "'kuh'"),
    "e": ("vowel", True, "the middle sound of pen", "ee", "'ay', or the i of pin"),
    "u": ("vowel", True, "the middle sound of sun, said clearly", "you", "'oo', or a weak, swallowed 'uh'"),
    "r": ("held", True, "rrrr, the first sound of run", "ar", "'ruh' or 'er'"),
    "h": ("glide", False, "a short breath out, the first sound of hat", "aitch", "'huh'"),
    "b": ("stop", True, "the first sound of bat", "bee", "'buh'"),
    "f": ("held", False, "ffff, the first sound of fan", "eff", "'fuh'"),
    "l": ("held", True, "llll, the first sound of lap", "ell", "'luh' or 'ull'"),
    "j": ("affricate", True, "the first sound of jam", "jay", "'juh'"),
    "v": ("held", True, "vvvv, the first sound of van", "vee", "'vuh', or a voiceless fff"),
    "w": ("glide", True, "the first sound of wet", "double-you", "'wuh'"),
    "y": ("glide", True, "the first sound of yes", "why", "'yuh' or 'ee'"),
    "z": ("held", True, "zzzz, the buzz in zip", "zee", "'zuh', or a hissing sss"),
    "x": ("blend", False, "k and s together, the END of six", "ex", "'eks' with a vowel in front, or 'zuh'"),
    "sh": ("held", False, "shhhh, the first sound of ship", "ess-aitch", "'shuh'"),
    "ch": ("affricate", False, "the first sound of chip", "see-aitch", "'chuh'"),
}
HARD_TO_ISOLATE = ("b", "d", "g", "j", "w", "y")  # these need the voice, so a trace of vowel is hard to avoid: the expert decides


def table():
    """One row per sound, in teaching order, with every spelling in the lessons that plays it."""
    first, letters = {}, {}
    for g in GPCS:
        letters.setdefault(g["phoneme"], []).append(g["grapheme"])
        first.setdefault(g["phoneme"], g)
    slot = {}
    for g in GPCS:
        if g["grapheme"] in SOUNDS and g["phoneme"] not in slot and not (g["grapheme"] == "s" and g["phoneme"] == "/z/"):
            slot[g["phoneme"]] = g["grapheme"]
    slot["/k/"] = "k"
    slot["/z/"] = "z"
    rows = []
    for ph, g in first.items():
        s = slot[ph]; group, voiced, model, name, wrong = SOUNDS[s]
        base = next(x for x in GPCS if x["grapheme"] == s and x["phoneme"] == ph)
        lo, hi, held, how = GROUPS[group]
        rows.append(dict(slot=f"aud-ph-{s}", letter=s, ipa=ph, played_for=letters[ph], keyword=base["keyword"], mouth=g["mouth_cue"].split("; accent variants")[0], group=group, voiced=voiced,
                         model=model, not_name=name, wrong=wrong, min_ms=lo, max_ms=hi, held=held, how=how, lesson=g["introduced_in"]))
    assert len(rows) == 26 and {r["letter"] for r in rows} == set(SOUNDS), sorted(set(SOUNDS) ^ {r["letter"] for r in rows})
    return rows


if __name__ == "__main__":
    for r in table():
        print(r["slot"], r["ipa"], r["played_for"], r["keyword"], r["group"])
