"""Children's voices for the film and dialogue characters. DRAFT machine voices, not approved for teaching.

Model: Qwen3-TTS 0.6B Base (Apache-2.0). The twelve voices in tools/voices/ belong to no real child: they were made from written
descriptions with Qwen3-TTS 1.7B VoiceDesign (Apache-2.0). This file reads every line of the animals and children in clips.json;
audio.py then listens to each one, keeps the best take and times the words.
kidvoice.py MODEL OUT i/n TAKE [keys.json]
"""
import sys, os, json, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); APPS = os.path.abspath(HERE + "/../..")
WHO = {}
for v, n in {"b1": "lion tiger king boy", "b2": "rex octopus snowman rooster", "b3": "chip pig turtle snake bat crab", "b4": "pip", "b5": "gus monkey goat hedgehog penguin alien", "b6": "bear fox robot dragon elephant ogre troll lobster stone whale dino",
             "g1": "pat rabbit dolphin", "g2": "meg zebra", "g3": "snail sheep panda", "g4": "duck bee squirrel bug clock", "g5": "mice bird fish starfish chick baby", "g6": "girl owl cow hen"}.items():
    for w in n.split(): WHO[w] = v
TEXT = "Hello! My name is Sam. I like to play in the park with my friends. We run, we jump, and then we eat apples. Do you want to come with us?"
name = lambda k: hashlib.sha1(("kid" + WHO[k.split(":")[1].rstrip("~")] + k.split(":", 2)[2]).encode()).hexdigest()[:16]  # one voice says one sentence once, whoever uses it
def keys(apps=("learn", "speak/kids")):
    o = {}
    for a in apps:
        for v in json.load(open(f"{APPS}/{a}/data/clips.json")).values():
            for k in v:
                if k[:2] == "s:" and k.split(":")[1].rstrip("~") in WHO: o[name(k)] = k
    return o
if __name__ == "__main__":
    import torch, soundfile as sf, time
    from qwen_tts import Qwen3TTSModel
    mod, out, part, take = sys.argv[1:5]; i, n = map(int, part.split("/")); os.makedirs(out, exist_ok=True); torch.set_num_threads(max(1, 4 // n)); torch.manual_seed(100 + 10 * int(take) + i)
    K = {name(k): k for k in json.load(open(sys.argv[5]))} if len(sys.argv) > 5 else keys(); L = sorted(((len(k.split(":", 2)[2]), h, k) for h, k in K.items() if not os.path.exists(f"{out}/{h}_{take}.wav")), reverse=True); B = 8; L = [L[a:a + B] for a in range(0, len(L), B)][i::n]
    m = Qwen3TTSModel.from_pretrained(mod, device_map="cpu", dtype=torch.bfloat16); P = {v: m.create_voice_clone_prompt(ref_audio=f"{HERE}/voices/{v}.mp3", ref_text=TEXT)[0] for v in sorted(set(WHO.values()))}
    t0 = time.time(); tot = 0
    for q, b in enumerate(L):
        w, sr = m.generate_voice_clone(text=[k.split(":", 2)[2] for _, _, k in b], language=["English"] * len(b), voice_clone_prompt=[P[WHO[k.split(":")[1].rstrip("~")]] for _, _, k in b], temperature=.7, max_new_tokens=int(12.5 * (3 + b[0][0] / 7)))
        for x, (_, h, _) in zip(w, b): sf.write(f"{out}/{h}_{take}.tmp.wav", x, sr, subtype="PCM_16"); os.rename(f"{out}/{h}_{take}.tmp.wav", f"{out}/{h}_{take}.wav"); tot += len(x) / sr
        print(q + 1, "/", len(L), "dài", round(tot), "mất", round(time.time() - t0), flush=True)
