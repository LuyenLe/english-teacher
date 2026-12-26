"""The first four lessons: reading the alphabet (CEO direction of 26 Dec 2026, DR-003).

26 names in four short lessons, three or four new letters at a time: see, hear, say it yourself, check. Letters whose names or
shapes are easy to mix up stand side by side in the questions. Only the NAMES are taught here; the sounds start in Stage 01.
Ids L00-11 to L00-14 are new so that the older lessons and saved progress keep theirs; LESSON_ORDER puts these lessons first.
"""
from lib import *
from letters import FORMATION
from adult_vi import VI
import feedback_vi
from phonics_helpers import place
from reading_path import see_then_hear

S = "S00"
NOTE = {
    "abcd": ("A is one long name, not the short sound in “cat”. B, C and D all end the same way: listen to the start. Do not use Vietnamese names such as “bờ, cờ, dờ”.",
             "A đọc gần như “ây”, không đọc “a”. B, C, D có phần đuôi giống nhau, chỉ khác lúc bắt đầu: “bi”, “xi”, “đi”. Không đọc “bờ, cờ, dờ”."),
    "efg": ("E sounds like a long “ee”: Vietnamese learners often mix up E and I. F ends with air between the teeth and the lip. G starts like “jeep”.",
            "E đọc gần như “i” kéo dài: trẻ Việt hay nhầm E với I. F đọc “ép” nhưng cuối phải thổi hơi, răng chạm môi. G bắt đầu như từ “jeep”."),
    "hijk": ("H ends with the “ch” of “lunch”. I says “eye”. J says “jay” and K says “kay”: the ending is the same as A.",
             "H đọc “ây” rồi thêm tiếng “ch” ở cuối. I đọc “ai”, không đọc “i”. J và K có phần đuôi giống chữ A."),
    "lmn": ("Finish each name: L ends with the tongue up, M with closed lips, N with the tongue behind the teeth.",
            "Đọc trọn phần cuối: L cong lưỡi lên, M khép môi, N để lưỡi sau răng. Trẻ Việt hay bỏ mất âm cuối."),
    "opq": ("O starts open and ends with round lips. P has a puff of air. Q says “cue”.",
            "O đọc gần như “âu”, cuối tròn môi. P bật hơi, không đọc thành “bi”. Q đọc “kiu”, không đọc “quy”."),
    "rstu": ("R says “are”: curl the tongue. S ends with a hiss. T has a puff of air. U says “you”.",
             "R đọc như từ “are”, cong lưỡi. S đọc “ét” rồi xì hơi ở cuối. T bật hơi, không đọc thành “ti” nhẹ. U đọc “diu”, không đọc “u”."),
    "vwx": ("For V the top teeth touch the lip. W is a long name: “double you”. X ends with “ks”.",
            "V: răng trên chạm môi dưới, không đọc “vờ”. W có tên dài: “double you”. X đọc “éc” rồi thêm “x” ở cuối."),
    "yz": ("Y says “why”. In American English Z says “zee”.", "Y đọc như từ “why”. Trong tiếng Anh Mỹ, Z đọc “zi”, có rung cổ họng."),
}
# letter to hear -> three letters to choose from: names or shapes that are easy to mix up
EASY_TO_MIX = {"a": "aeh", "b": "bdp", "c": "ces", "d": "dbt", "e": "eia", "f": "fsx", "g": "gjc", "h": "han", "i": "iey", "j": "jga", "k": "kax", "l": "lmi", "m": "mnw",
               "n": "nmh", "o": "oaq", "p": "pbd", "q": "qup", "r": "rai", "s": "sfx", "t": "tpd", "u": "uqw", "v": "vbz", "w": "wuv", "x": "xsz", "y": "yiv", "z": "zvs"}

HOME = {}   # letter -> the block where it is taught


def hear(L, phase, letter, remed, capital=False, k=0):
    opts = place([x.upper() if capital else x for x in EASY_TO_MIX[letter]], letter.upper() if capital else letter, k)
    shown = letter.upper() if capital else letter
    return L.sc(phase, 0, "Listen. Tap the letter you hear.", "Which letter is it?", opts, shown, f"This is the letter {shown}.", skill("alphabet.letter_names"),
                text=[], remed=remed, audio=a_letter_name(letter, L.lid), listen=True, hint="Listen again. Say the name, then look for the letter.")


def name_it(L, phase, letter, remed, k=0):
    return see_then_hear(L, phase, 1, letter, list(EASY_TO_MIX[letter]), remed, k, letter=True)


def cards(L, letters, title, phase="teach", mixed=False):
    en, vi_ = NOTE.get(letters, ("Hide nothing and do not hurry. If a name is hard, listen once more and say it together.", "Không cần vội. Chữ nào khó thì nghe lại một lần rồi cùng đọc với con."))
    return L.block("explanation", title, "Say the name of each letter. Then tap to check." if mixed else "Look at the letter. Listen to its name. Say it out loud.", phase,
                   examples=[c.upper() + c for c in letters], assets=[a_letter_name(c, L.lid) for c in letters], view="letter_cards",
                   meta={"letters": list(letters), "mixed": mixed}, adult={"en": en, "vi": vi_})


def lesson(lid, first, last, groups, chart, mix, review, mid, own, check, write, nxt, order_q, next_q, prereq):
    letters = "".join(groups)
    span = f"{first} to {last}"
    L = Lesson(lid, S, f"The alphabet: read {span}",
               [f"Tap the right letter from {span} when you hear its name.", f"See a letter from {span} and say its name.", f"Say the letters {span} in order.",
                f"Copy the small letters {write[0]} and {write[1]}."],
               [prereq] if prereq else [], "None. The learner can look at a screen, listen and tap." if not prereq else f"{prereq}: the letters before {first}.",
               f"Names of the letters {span}, capital and small together.", f"{prereq}: letter names learned so far." if prereq else "None (first lesson).")
    L.block("intro", "What you will learn", "Today you will read letters by their names.", "intro", view="intro", meta={"letters": list(letters)})
    if review:
        r = [name_it(L, "review", x, HOME[x], n) if n % 2 else hear(L, "review", x, HOME[x], k=n + 1) for n, x in enumerate(review)]
        L.exblock("review", r, "Warm-up", "Remember what you learned before.")
    for n, g in enumerate(groups):
        b = cards(L, g, "Read " + ", ".join(g.upper()))
        HOME.update({x: b for x in g})
        q = []
        for m, (kind, x) in enumerate(mid[n]):
            q.append(name_it(L, "guided", x, b, m + n) if kind == "say" else hear(L, "guided", x, b, capital=kind == "HEAR", k=m + n))
        L.exblock("teach", q, "Try these letters", "Listen and look.")   # practice straight after three or four new letters, inside the teaching part
    w = L.block("explanation", f"All the letters {chart[0].upper()} to {chart[-1].upper()}", "Say the letters in order. Tap a letter to hear its name.", "worked_example",
                examples=[c.upper() + c for c in chart], assets=[a_letter_name(c, L.lid) for c in chart], view="letter_names", meta={"letters": list(chart), "ordered": True},
                adult={"en": "Say them together first, touching each letter. Then let the learner say them alone. A song is fine, but touch the letter while you sing it.",
                       "vi": "Lần đầu đọc cùng con, vừa đọc vừa chỉ. Sau đó để con đọc một mình. Hát bài chữ cái cũng được, nhưng phải chỉ đúng chữ khi hát."})
    cards(L, mix, "Letters out of order", "worked_example", mixed=True)
    g = [L.order("guided", 2, "Put the letters in alphabet order.", "Put them in order.", list(order_q), "The alphabet goes " + ", ".join(order_q) + ".", skill("alphabet.order"), text=[], remed=w),
         L.sc("guided", 2, "Tap one answer.", "Which letter comes next?", list(next_q[1]), next_q[2], f"After {next_q[0].split()[-2]} comes {next_q[2]}.", target={"kind": "line", "text": next_q[0]},
              tags=skill("alphabet.order"), text=[], remed=w, hint="Say the letters in order from the start.")]
    L.exblock("guided", g, "Letters in order", "Say the letters, then choose.")
    q = [name_it(L, "independent", x, HOME[x], n + 1) if kind == "say" else hear(L, "independent", x, HOME[x], capital=kind == "HEAR", k=n + 2) for n, (kind, x) in enumerate(own)]
    L.exblock("independent", q, "Read the letters by yourself", "Now try these by yourself.")
    f = L.block("image", f"How to write {write[0]} and {write[1]}", "Cues: " + " / ".join(f"{x}: {FORMATION[x]}" for x in write), "writing",
                say="Watch how to write the letter. Then trace it with your finger.", assets=[a_form(x, lid) for x in write], view="formation", meta={"letters": list(write)},
                adult={"en": "Writing the letter by hand helps the learner remember it. Say the name of the letter each time it is written.",
                       "vi": "Tự tay viết giúp con nhớ mặt chữ lâu hơn. Mỗi lần viết xong một chữ, cho con đọc to tên chữ."})
    e = L.written("writing", 3, "Write each letter three times. Say its name as you write.", f"Copy each small letter three times on the line: {write[0]}, {write[1]}. Say its name as you write.",
                  "RUB-S00-LETTER-COPY", [f"{' '.join(write[0] * 3)}   {' '.join(write[1] * 3)}"], ["Started at the wrong end", "Letter not on the line"],
                  "Trace the model once more, then copy it once.", skill("writing.letter_formation"), remed=f, assets=[a_form(x, lid) for x in write], mode="letters")
    L.exercises[-1]["x_letters"] = list(write)
    L.exblock("writing", [e], "Write the letters", "Copy the letters.")
    a = [name_it(L, "assessment", x, HOME[x], n) if kind == "say" else hear(L, "assessment", x, HOME[x], capital=kind == "HEAR", k=n + 1) for n, (kind, x) in enumerate(check)]
    L.exblock("assessment", a, "Check what you learned", f"{ {4: 'Four', 6: 'Six'}[len(a)]} questions. Show what you know.")
    L.block("summary", "Summary and next step", f"You can read the letters {span}. {nxt}", "summary")
    L.d["x_assessment_threshold_proposal"] = {"exercise_ids": a, "pass": f"{len(a) - 1} of {len(a)}", "status": "PROPOSAL - mastery thresholds are an open PO decision"}
    L.d["x_remediation_recommendation"] = "Open the letter cards again for the letters that were missed. Come back tomorrow for a short review instead of repeating the whole lesson now."
    return L


def build():
    return [
        lesson("L00-11", "A", "G", ["abcd", "efg"], "abcdefg", "dagcebf", "", [[("hear", "a"), ("say", "c"), ("hear", "b")], [("hear", "e"), ("say", "f"), ("HEAR", "g")]],
               [("say", "b"), ("hear", "d"), ("say", "a"), ("HEAR", "e")], [("hear", "c"), ("say", "g"), ("say", "e"), ("HEAR", "d")], "ca", "Next: H to N.",
               "ABCD", ("C D E _", "GFB", "F"), None),
        lesson("L00-12", "H", "N", ["hijk", "lmn"], "abcdefghijklmn", "mhkinjl", "beg", [[("hear", "i"), ("say", "h"), ("hear", "j")], [("hear", "l"), ("say", "m"), ("HEAR", "n")]],
               [("say", "j"), ("hear", "k"), ("say", "i"), ("HEAR", "m")], [("hear", "h"), ("say", "n"), ("say", "k"), ("HEAR", "i")], "li", "Next: O to U.",
               "HIJK", ("J K L _", "NMH", "M"), "L00-11"),
        lesson("L00-13", "O", "U", ["opq", "rstu"], "hijklmnopqrstu", "tqrusop", "jmi", [[("hear", "q"), ("say", "p"), ("hear", "o")], [("hear", "r"), ("say", "s"), ("hear", "u"), ("HEAR", "t")]],
               [("say", "u"), ("hear", "p"), ("say", "r"), ("HEAR", "q")], [("hear", "s"), ("say", "o"), ("say", "t"), ("HEAR", "u")], "ot", "Next: V to Z and the whole alphabet.",
               "PQRS", ("R S T _", "VUQ", "U"), "L00-12"),
        lesson("L00-14", "V", "Z", ["vwx", "yz"], "abcdefghijklmnopqrstuvwxyz", "gzbwyeixvjq", "quri", [[("hear", "w"), ("say", "v"), ("hear", "x")], [("hear", "y"), ("say", "z")]],
               [("say", "x"), ("hear", "z"), ("say", "y"), ("HEAR", "w"), ("say", "e"), ("hear", "i")], [("hear", "v"), ("say", "w"), ("HEAR", "z"), ("HEAR", "g"), ("say", "h"), ("hear", "o")], "vz",
               "You read the whole alphabet! Next: how books and pages work.", "WXYZ", ("W X Y _", "XZV", "Z"), "L00-13"),
    ]


VI.update({
    "Today you will read letters by their names.": "Hôm nay con đọc tên các chữ cái.",
    "Look at the letter. Listen to its name. Say it out loud.": "Nhìn chữ. Nghe tên chữ. Đọc to lên.",
    "Say the name of each letter. Then tap to check.": "Con đọc tên từng chữ. Rồi chạm để nghe kiểm tra.",
    "Say the letters in order. Tap a letter to hear its name.": "Đọc các chữ theo thứ tự. Chạm vào chữ để nghe tên.",
    "Write each letter three times. Say its name as you write.": "Viết mỗi chữ ba lần. Vừa viết vừa đọc tên chữ.",
    "Letters out of order": "Đọc chữ không theo thứ tự", "Try these letters": "Thử ngay với các chữ này", "Letters in order": "Chữ cái theo thứ tự",
    "Read the letters by yourself": "Con tự đọc chữ",
})
for _a, _b in ("AG", "HN", "OU", "VZ"):
    VI[f"The alphabet: read {_a} to {_b}"] = f"Bảng chữ cái: đọc từ {_a} đến {_b}"
    VI[f"Tap the right letter from {_a} to {_b} when you hear its name."] = f"Nghe tên chữ và chọn đúng chữ từ {_a} đến {_b}."
    VI[f"See a letter from {_a} to {_b} and say its name."] = f"Nhìn chữ từ {_a} đến {_b} và đọc đúng tên."
    VI[f"Say the letters {_a} to {_b} in order."] = f"Đọc các chữ từ {_a} đến {_b} theo đúng thứ tự."
for _a, _b in ("ca", "li", "ot", "vz"):
    VI[f"Copy the small letters {_a} and {_b}."] = f"Viết được chữ thường {_a} và {_b}."
    VI[f"How to write {_a} and {_b}"] = f"Cách viết chữ {_a} và {_b}"
for _g in NOTE:
    VI["Read " + ", ".join(_g.upper())] = "Đọc chữ " + ", ".join(_g.upper())
for _x in "GNUZ":
    VI[f"All the letters A to {_x}"] = f"Các chữ từ A đến {_x}"
VI["All the letters H to U"] = "Các chữ từ H đến U"
feedback_vi.VI.update({   # hints
    "Listen again.": "Nghe lại lần nữa.", "Say the name, then look for the letter.": "Đọc tên chữ, rồi tìm chữ đó.", "Say the letters in order from the start.": "Đọc lại các chữ từ đầu.",
})
