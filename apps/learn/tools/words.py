"""content/words.txt -> {word: (nghĩa, hình)}; ALIAS maps short actor names to icon names."""
import os, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ALIAS = {"orange-fruit": "tangerine", "bee": "honeybee", "can": "canned-food", "hen": "chicken", "fox-face": "fox", "moth": "butterfly", "starfish": "coral", "superhero": "man-superhero", "probing-cane": "white-cane", "shirt": "t-shirt",
         "witch": "woman-mage", "garden": "potted-plant", "elf": "woman-elf", "mage": "man-mage", "squirrel": "chipmunk", "lamb": "ewe"}
def words():
    out = {}
    for x in open(ROOT + "/content/words.txt", encoding="utf-8").read().replace("\n", " ").split("; "):
        w, r = x.strip().split("=", 1); m, _, i = r.partition(":"); out[w] = (m.strip(), i.strip())
    return out
