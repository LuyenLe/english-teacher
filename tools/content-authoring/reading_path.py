"""From letters to a word the learner has never seen (CEO direction, DR-003).

name of the letter -> sound of the letter -> vowel + ending ("a, t, at") -> first sound + ending ("s, at, sat") -> read a new word alone.
Each lesson of Stage 01 and 02 gets the same path. The order of the sounds (GPC progression) is not touched here.
Blocks and exercises are added AFTER the lesson is written and then moved into place, so older ids (and saved progress) stay the same.
"""
import re
from lib import *
from gpc_check import LEX
from phonics_helpers import place, sound_ids
from adult_vi import VI
import feedback_vi

NEW_WORD = "Read a word you have not seen before."


def ending(w):
    """'sat' -> ('at', pairs of 'at'). Only words with one sound before the vowel are used here."""
    pr = LEX[w]["pairs"]
    assert len(pr) == 3, (w, "needs first sound + vowel + end")
    return "".join(g for g, _ in pr[1:]), pr[1:]


def a_ending(w, lesson):
    """The recording of the ending. Where the ending is itself a word with the same sounds (at, in), it is the same recording."""
    e, pr = ending(w)
    if e in LEX and LEX[e]["pairs"] == pr:
        return a_word(e, lesson)
    return asset(f"AUD-RM-{e}", "audio", "rime", e, f"Say '{e}' as one piece, the way it sounds at the end of '{w}'. Do not spell it and do not add a first sound.", w, lesson)


def after(L, anchor, ids):
    """Move the blocks `ids` behind the block `anchor`."""
    b = L.d["blocks"]
    mine = [x for x in b if x["block_id"] in ids]
    rest = [x for x in b if x["block_id"] not in ids]
    n = next(i for i, x in enumerate(rest) if x["block_id"] == anchor)
    L.d["blocks"] = rest[:n + 1] + mine + rest[n + 1:]


def last_of(L, phase):
    return [x for x in L.d["blocks"] if x["metadata"]["x_phase"] == phase][-1]["block_id"]


def before_id(L, view):
    b = L.d["blocks"]
    return b[next(i for i, x in enumerate(b) if x["metadata"].get("view") == view) - 1]["block_id"]


def objective(L, text):
    L.d["objectives"].append({"objective_id": f"{L.lid}.O{len(L.d['objectives']) + 1}", "text": text, "x_text_vi": vi(text)})
    return len(L.d["objectives"]) - 1


# ---------------------------------------------------------------- teaching screens
def name_and_sound(L, letters):
    from phonics_helpers import GPCS
    first = {x: next(g for g in GPCS if g["grapheme"] == x) for x in letters}
    play = []
    for x in letters:
        play += [a_letter_name(x, L.lid), a_phoneme(x, first[x]["phoneme"], L.lid)]
    return L.block("explanation", "A name and a sound", "Every letter has a name and a sound. We use the sounds to read words.", "teach", examples=list(letters), view="name_sound",
                   play=play, meta={"letters": list(letters)},
                   adult={"en": "The name is for talking about the letter. The sound is for reading. When the learner reads a word, help with the sounds, never with the names.",
                          "vi": "Tên chữ dùng để gọi chữ đó. Âm dùng để đọc từ. Khi con đọc một từ, hãy nhắc bằng ÂM, không nhắc bằng tên chữ."})


def join_blocks(L, families):
    """families: lists of words with the same ending. The learner joins vowel and end first, then changes the first sound."""
    fam, assets, words = [], [], []
    for ws in families:
        e = {ending(w)[0] for w in ws}
        assert len(e) == 1, ws
        snd = a_ending(ws[0], L.lid)
        fam.append({"text": e.pop(), "audio": snd.lower(), "words": list(ws)})
        assets += [snd] + [x for w in ws for x in sound_ids(L, w)] + [a_word(w, L.lid) for w in ws]
        words += ws
    w = families[0][0]
    g = [x for x, _ in LEX[w]["pairs"]]
    e = fam[0]["text"]
    return L.block("example", "Join: the end first, then the first sound", "First join the vowel and the end. Then add the first sound. Read the word.", "worked_example", examples=words,
                   assets=list(dict.fromkeys(assets)), view="onset_rime", meta={"families": fam},
                   adult={"en": f"Two steps: {g[1]}, {g[2]}, {e}. Then {g[0]}, {e}, {w}. Say the sounds, not the letter names. Then change only the first letter: the end stays the same.",
                          "vi": f"Đánh vần hai bước: “{g[1]} – {g[2]} – {e}”, rồi “{g[0]} – {e} – {w}”. Đọc ÂM, không đọc tên chữ. Sau đó chỉ đổi chữ đầu, phần vần giữ nguyên."})


def read_cards(L, words):
    cards = [{"word": w, "rime": ending(w)[0], "rime_audio": a_ending(w, L.lid).lower()} for w in words]
    assets = [x for w in words for x in [a_word(w, L.lid), a_ending(w, L.lid)] + sound_ids(L, w)]
    first = L.lid == "L01-01"   # four letters leave no word over: these are read again, without help
    return L.block("example", "Read words by yourself" if first else "Read new words by yourself", "Read each word by yourself. Then tap to check.", "reading", examples=list(words), assets=list(dict.fromkeys(assets)),
                   view="read_cards", meta={"cards": cards},
                   adult={"en": "Now without help. Wait: count to five in your head before you help. If the word is hard, open “Help me join” and let the learner read it again.",
                          "vi": "Bây giờ con đọc không có trợ giúp. Hãy chờ: đếm thầm đến năm rồi mới giúp. Nếu khó, bấm “Giúp con ghép” rồi để con tự đọc lại cả từ."} if first else
                         {"en": "These words are new. Wait: count to five in your head before you help. If the word is hard, open “Help me join” and let the learner read it again.",
                          "vi": "Đây là những từ con chưa gặp. Hãy chờ: đếm thầm đến năm rồi mới giúp. Nếu khó, bấm “Giúp con ghép” rồi để con tự đọc lại cả từ."})


# ---------------------------------------------------------------- questions
def see_then_hear(L, phase, obj, target, options, remed, k=0, letter=False, unseen=False):
    """The learner SEES a letter or a word, says it, and finds the matching voice among three. The answers are sounds; nothing is printed on them."""
    opts = place(options, target, k)
    snd = [a_letter_name(o, L.lid) if letter else a_word(o, L.lid) for o in opts]
    if letter:
        say, why = "Say the name of this letter. Then listen and tap the one that matches.", f"This is the letter {target}."
        hint, tags = "Say the letters in order until you come to this one.", skill("alphabet.letter_names")
    else:
        say, why = "Read this word by yourself. Then listen and tap the one that matches.", f"The word is {target}."
        hint, tags = "Join the vowel and the end first. Then add the first sound.", skill("decoding.word_reading", "phonics.blending")
    e = L.sc(phase, obj, say, say, opts, target, why, tags, hint=hint, text=[] if letter else opts, remed=remed, rem_note="Joining sounds", assets=snd,
             interaction="pick_sound", target={"kind": "grapheme" if letter else "word", "text": target}, word=None if letter else target)
    if unseen:
        L.exercises[-1]["x_unseen_word"] = target
    return e


def read_then_picture(L, phase, obj, word, options, remed, k=0):
    opts = place(options, word, k)
    media = {f"o{n + 1}": {"image": a_obj(w), "alt": f"a picture of a {w}"} for n, w in enumerate(opts)}
    say = "Read this word. Then tap its picture."
    return L.sc(phase, obj, say, say, opts, word, f"The word is {word}.", skill("decoding.word_reading", "phonics.blending"), text=[word],
                hint="Join the vowel and the end first. Then add the first sound.", remed=remed, rem_note="Joining sounds",
                assets=[a_word(w, L.lid) for w in opts], target={"kind": "word", "text": word}, word=word, extra={"x_option_media": media})


# word families; picture question; see-then-hear question; new words to read alone; new word in the check at the end (None: no new word can be made yet)
PATH = {
    "L01-01": ([["sat", "pat"], ["tap", "sap"]], ("tap", ["map", "cat"]), ("sap", ["tap", "pat"]), ["sat", "tap", "pat"], ("pat", ["sat", "tap"], False)),
    "L01-02": ([["man", "pan", "tan"], ["dad", "mad"], ["pin", "tin"], ["sit", "pit"]], ("pin", ["pan", "pig"]), ("tin", ["pin", "tan"]), ["sad", "nip", "dim"], ("mat", ["map", "sat"], True)),
    "L01-03": ([["got", "dot", "pot"], ["top", "pop"], ["pig", "dig"], ["cat", "mat"]], ("dig", ["dog", "pig"]), ("cot", ["cat", "dot"]), ["mop", "tag", "nod"], ("cog", ["cot", "dog"], True)),
    "L01-04": ([["hen", "pen", "ten"], ["pet", "get"], ["sun", "run"], ["hug", "rug", "mug"]], ("rug", ["rat", "bug"]), ("ten", ["tan", "pen"]), ["hot", "nut", "hip"], ("net", ["pet", "nut"], True)),
    "L01-05": ([["bed", "fed"], ["log", "fog", "jog"], ["fun", "bun"], ["jam", "ham"]], ("bag", ["bug", "bat"]), ("fog", ["log", "fig"]), ["leg", "lid", "job"], ("bus", ["bug", "bun"], True)),
    "L01-06": ([["six", "mix", "fix"], ["box", "fox"], ["wet", "vet"], ["van", "fan"]], ("web", ["wet", "bed"]), ("mix", ["six", "fix"]), ["win", "yam", "yap"], ("wig", ["wag", "win"], True)),
    "L01-07": ([["his"], ["has"], ["bus"]], ("bus", ["bug", "sun"]), ("his", ["has", "is"]), ["hid", "cut", "fat"], ("rib", ["rub", "rob"], True)),
    "L01-08": ([["bat", "rat"], ["jet", "let"], ["bit", "kit"], ["hot", "lot"], ["cut", "nut"]], ("pen", ["pan", "pin"]), ("hot", ["hat", "hit"]), ["set", "rip", "gum", "rod"], ("tug", ["tub", "bug"], True)),
    "L02-01": ([["ship", "chip"], ["shop", "chop"], ["fish", "dish"], ["shin", "chin"]], ("dish", ["fish", "dig"]), ("chop", ["shop", "chip"]), ["shot", "cash", "rich"], ("such", ["much", "chum"], True)),
    "L02-02": ([["back", "pack"], ["rock", "sock"], ["bell", "tell"], ["duck", "luck"]], ("sock", ["rock", "sun"]), ("lock", ["luck", "rock"]), ["kick", "mess", "pill"], ("neck", ["deck", "net"], True)),
}


def add_path(L):
    fam, pic, hear, alone, check = PATH[L.lid]
    o = objective(L, NEW_WORD)
    blend = L.tb["blend"]
    join = join_blocks(L, fam)
    after(L, blend, [join])
    L.tb["join"] = join
    if L.lid == "L01-01":
        after(L, L.d["blocks"][0]["block_id"], [name_and_sound(L, "satp")])
    if L.lid == "L01-02":
        after(L, before_id(L, "listen_blend"), [rule(L, "The vowel in the middle", "Look at the letter in the middle. In a short word it says its short sound.", ["sat", "sit"],
              {"en": "The rule for all short words in this stage: one vowel between two consonants says its short sound, never its name.",
               "vi": "Quy tắc cho mọi từ ngắn ở chặng này: một nguyên âm đứng giữa hai phụ âm thì đọc âm ngắn, không đọc theo tên chữ."})])
    if L.lid == "L01-03":
        after(L, before_id(L, "listen_blend"), [rule(L, "One sound, two letters: c or k", "The letters c and k make the same sound. We write c before a and o. We write k before i.", ["cat", "cot", "kid", "kit"],
              {"en": "Reading is easy here: both say the same sound. The rule helps with writing. At the start of a word: c before a, o, u; k before e, i.",
               "vi": "Khi đọc thì hai chữ này giống nhau. Quy tắc giúp khi viết: ở đầu từ, c đứng trước a, o, u; k đứng trước e, i."})])
    at = last_of(L, "independent")
    e = [read_then_picture(L, "independent", o, pic[0], [pic[0]] + pic[1], join, k=1), see_then_hear(L, "independent", o, hear[0], [hear[0]] + hear[1], join, k=2)]
    after(L, at, [L.exblock("independent", e, "Read the word you see", "Read the word first. Then choose.")])
    after(L, before_id(L, "passage"), [read_cards(L, alone)])
    at = last_of(L, "assessment")
    e = see_then_hear(L, "assessment", o, check[0], [check[0]] + check[1], join, k=1, unseen=check[2])
    after(L, at, [L.exblock("assessment", [e], "Read one more word" if not check[2] else "Read a new word", "One word to read by yourself.")])
    t = L.d["x_assessment_threshold_proposal"]
    a, n = map(int, re.match(r"(\d+) of (\d+)", t["pass"]).groups())
    t["exercise_ids"] = t["exercise_ids"] + [e]
    t["pass"] = f"{a + 1} of {n + 1}"
    return L


def rule(L, title, body, words, adult):
    return L.block("explanation", title, body, "teach", examples=words, view="digraph", assets=list(dict.fromkeys([a_word(w, L.lid) for w in words] + [x for w in words for x in sound_ids(L, w)])),
                   meta={"words": [{"word": w} for w in words]}, adult=adult)


VI.update({
    NEW_WORD: "Tự đọc được một từ chưa gặp bao giờ.",
    "A name and a sound": "Tên chữ và âm của chữ",
    "Every letter has a name and a sound. We use the sounds to read words.": "Mỗi chữ có tên và có âm. Khi đọc từ, ta dùng âm.",
    "Join: the end first, then the first sound": "Đánh vần: ghép vần trước, rồi thêm âm đầu",
    "First join the vowel and the end. Then add the first sound. Read the word.": "Ghép vần trước. Rồi thêm âm đầu. Đọc cả từ.",
    "Read new words by yourself": "Tự đọc từ mới", "Read words by yourself": "Tự đọc từ",
    "Read each word by yourself. Then tap to check.": "Con tự đọc từng từ. Rồi chạm để nghe kiểm tra.",
    "Say the name of this letter. Then listen and tap the one that matches.": "Con đọc tên chữ này. Rồi nghe và chọn tiếng đúng.",
    "Read this word by yourself. Then listen and tap the one that matches.": "Con tự đọc từ này. Rồi nghe và chọn tiếng đúng.",
    "Read this word. Then tap its picture.": "Con đọc từ này. Rồi chạm vào hình đúng.",
    "Read the word you see": "Nhìn từ và đọc", "Read a new word": "Đọc một từ mới", "Read one more word": "Đọc thêm một từ",
    "The vowel in the middle": "Nguyên âm ở giữa",
    "Look at the letter in the middle. In a short word it says its short sound.": "Nhìn chữ ở giữa. Trong từ ngắn, chữ này đọc âm ngắn.",
    "One sound, two letters: c or k": "Một âm, hai cách viết: c hay k",
    "The letters c and k make the same sound. We write c before a and o. We write k before i.": "Chữ c và k đọc cùng một âm. Viết c trước a và o. Viết k trước i.",
})
feedback_vi.VI.update({   # hints
    "Join the vowel and the end first.": "Ghép phần vần trước.", "Then add the first sound.": "Rồi thêm âm đầu.",
    "Say the letters in order until you come to this one.": "Đọc các chữ theo thứ tự cho tới chữ này.",
})
