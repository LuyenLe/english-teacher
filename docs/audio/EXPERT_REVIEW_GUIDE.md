# Expert review: 26 letter sounds

Made by `tools/recording/kit.py`. For an independent phonics specialist. You must not be the person who recorded the sounds or an employee of the studio.

## What to do

1. Use headphones. Listen to every take with the script beside you (`RECORDING_SCRIPT_26_SOUNDS.md`).
2. Fill in `expert_review_sheet.csv`, one row for each sound. Write `yes` or `no` in each check.
3. Name the best take in `chosen_take`, for example `t3`.
4. Write `pass` in `decision` only when all five checks are `yes`. Otherwise write `record_again` and say why in `note`.
5. Use the reviewer code you were given. Do not write your name in the sheet: this repository is public.

## The five checks

| Column | Question |
|---|---|
| correct_sound | Is it the sound in the script, clearly enough for a beginner to tell it from similar sounds? |
| not_letter_name | Is it the sound, and not the name of the letter? |
| no_added_vowel | Is there no vowel after a consonant (no "tuh", "muh")? For b, d, g, j, w and y: is any trace so short that a child still blends correctly? |
| en_us | Is it General American? |
| clean_recording | No click, breath, echo, noise or cut-off end? |

## Pairs to compare side by side

i and e, e and a, a and u, o and u, s and z, f and v, sh and ch, ch and j, p and b, t and d, k and g, m and n, r and w, l and r.

Then play them as the app does: s, a, t, sat. Do the sounds lead to the word?

## Please also decide

- Are the lengths in the script right for five- and six-year-olds?
- Should the app play the normal take or the long take when it joins sounds?
- Is /ɑ/ for o the right choice, as in *on* and *hot*?
