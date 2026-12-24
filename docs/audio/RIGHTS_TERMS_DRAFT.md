# Rights terms for the voice recordings (DRAFT)

**This is a working draft, not legal advice. A lawyer must review it before anyone signs.** Decision: `docs/decisions/DR-002-official-letter-sound-audio.md`.

Do not put signed contracts, names, addresses or payment details in this public repository. The repository holds only codes, such as `RIGHTS-001` and `US-VOICE-01`.

## What the contract must give us

| Point | Term to ask for |
|---|---|
| Commercial use | Use in paid and free products, worldwide, for as long as we like |
| Editing | Cut, level, change format, shorten, lengthen, and join with other sounds, music or pictures |
| Distribution | Copy, publish, stream and put into apps, websites and downloads, and let hosting and app-store partners do so on our behalf |
| Future products | Use in later versions and other products of the company, without a new fee |
| Transfer | We may pass these rights on with the product or the company |
| No other owner | The speaker confirms that the recordings are their own work, that no studio, employer, agency or union rule limits our rights, and that nothing was copied from a dictionary or another product |
| Studio | The studio gives up any rights in the recordings, in writing |
| Raw files | We receive and keep every take |
| Credit | Whether and how the speaker is named |

## What to agree in fairness to the speaker

- **No voice cloning.** The recordings are not used to train or imitate the speaker's voice by machine without a separate written agreement.
- The recordings are used for teaching products, not for advertising or for statements in the speaker's name.
- Fee, number of re-takes included, and what a later session costs.
- Personal data: what we keep, where, and for how long.

## Before import: the rights record

The person in charge fills this in after signing, and keeps it with the raw files, outside the repository. `takes.py import` reads it and stops if one of the three rights is not `true`.

```json
{
  "ref": "RIGHTS-001",
  "speaker": "US-VOICE-01",
  "commercial_use": true,
  "editing": true,
  "distribution": true
}
```
