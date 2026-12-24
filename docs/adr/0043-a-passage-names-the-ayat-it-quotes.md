---
status: accepted
---

# A passage names the ayat it quotes

Issue #1830. A saved unit could say that words name a person, an event or a place, but not an ayah. A report such as
«نزلت بمنى» therefore had nothing to tie the place to.

An identification can now hold `ayat`: one ayah (`5:3`) or a run of ayat in one surah (`2:285-286`). `model:check` fails
one that the mushaf does not have.

- `REVEALED_AT` ties the ayat to the place where they came down.
- `REVEALED_DURING` ties them to an event during which they came down. It does not say that they are about the event.
  `REVEALED_ABOUT_EVENT` says that.

The statement must quote the ayah and name the place or event. A run of ayat gives one edge for each ayah, all resting on
the same assertion.

- **Makki and Madani give no place.** al-Suyuti gives three definitions of the two, so «مكية» never becomes Makkah.
- **Each view stays its own assertion.** Two scholars who name two places are both kept, and none is chosen.
- **A whole surah is not covered yet.** «نزلت سورة كذا بمكة» is about the surah and not about each ayah in it, since
  scholars leave ayat out of such a view. It waits for the surah to be an entity.
- **Part of an ayah is not covered.** The tie is to the ayah, and the quoted statement keeps the exact words.
