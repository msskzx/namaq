# Reading trial, 23 December 2026

A test of the method in the [data pass plan](https://claude.ai/artifact/9yuEofcr6Kon2GoSBnAThu), on 21 short passages from the books the app covers. It publishes no facts. Nothing here is read by the app or the pipeline.

- `passages/`: the text that was read. Footnotes and neighbouring entries were cut from some of them.
- `commentary/`: pages of Fath al-Bari and al-Kawkab al-Wahhaj, used only to settle who is speaking.
- `format.md`: how a reader records a passage.
- `a/` and `b/`: the two readers' records, left as they were written.

Reader A skipped the paragraph labels, the name marks and the links inside chains, and had seen reader B's closing summary (not the records) before writing. Reader B recorded everything in the format.

## What we learned

**The paragraph labels are what stop a reader from skipping text.** Reader A did not label paragraphs and missed two whole ones in `itqan-2-fatihah`, the opinions on where Surat al-Nisa and Surat Yunus came down. Reader B labelled each paragraph first and has them. So the label comes first, and a page is finished only when every paragraph has a label with its facts, or a note that it holds none.

**Two readers agree on speakers.** Where both recorded the same saying and named its speaker, they named the same one. That includes the double «قال فقال» in Dimad's hadith, which al-Kawkab al-Wahhaj settles (10/343 to 345).

**Going to the commentary works, and a reader must look before writing "own view".** Neither reader could say who added «وبعض العوالي من المدينة على أربعة أميال» in al-Bukhari 550. Fath al-Bari 2/29 says it is al-Zuhri, not Anas. In `sira-3-dhu-al-khalasah` the pages we opened don't say who speaks from «وكان ذو الخلصة بيتا» on, so both records stay marked "own view" and would not be shown.

**Makki is not Makkah.** Reader B recorded a surah called Makki as "revealed at Makkah". Al-Suyuti gives three meanings of the word, and in the best known one it only means before the hijrah. The two need separate relations, and only an explicit place may reach the map.

**The readers split facts differently.** Reader B wrote each step of a story as a fact ("struck his chest", "rolled up the bed") and each word a tafsir explains. Reader A kept to ties, places, dates and opinions. The story text already holds the steps. The rule we propose is to record a fact when it ties two things we hold, or gives a place, time, age, office, number or opinion.

**Direction of a relation needs an example.** The two readers wrote `CALLED_TO_ISLAM` in opposite directions. The glossary defines it as caller to the person invited, so reader B was right and reader A reversed it, in `sira-1-dimad` and `sira-3-dhu-al-khalasah`. Each relation in the glossary should show one written example.

**Time.** Reader B took 9 minutes for all 21 passages, about 6,400 words, by the clock at the start and end of the reading (22:10:59 to 22:20:02 UTC). The record files don't hold the times. This is reading and recording only. Matching names to our records, comparing two readings and review come on top, and were not measured.

## What the glossary cannot hold yet

Checked against `data/glossary` on main at 5b8876e3.

| Missing | Passage | Words |
| --- | --- | --- |
| An ayah or surah to the place it came down | itqan-4-travel | نَزَلَتْ بِحَمْرَاءَ الْأَسَدِ |
| One view naming two places | itqan-2-fatihah | نِصْفُهَا بِمَكَّةَ وَنِصْفُهَا بِالْمَدِينَةِ |
| An ayah to the time of day or the journey | itqan-5-night | نَزَلَ أَكْثَرُ الْقُرْآنِ نَهَارًا |
| Makki or Madani, with whose meaning | itqan-1-definitions | أَنَّ الْمَكِّيَّ مَا نَزَلَ قَبْلَ الْهِجْرَةِ |
| A person to the place of burial | siyar-1-qutham | وَالصَّحِيحُ أَنَّ قَبْرَهُ بِسَمَرْقَنْدَ |
| A person to the place of birth (nothing holds it, not even as words) | siyar-3-ibn-abbas | لاَ خِلاَفَ أَنَّهُ وُلِدَ فِي الشِّعْبِ |
| A person to the place of death, as a tie. `died.place` keeps the words | siyar-1-qutham | فَاسْتُشْهِدَ بِهَا |
| An office to its place | siyar-1-qutham | اسْتَعْمَلَ قُثَمَ عَلَى مَكَّةَ |
| A journey or emigration, with where from and where to | saad-1-ibn-khawlah | من مكّة إلى المدينة |
| Who a person stayed with | saad-2-abu-marthad | نزلا على كلثوم بن الهِدْم |
| Where a person or a people lived or came from | itqan-5-night | بَنُو عَمْرِو بْنِ عَوْفٍ أَهْلُ قُبَاءَ |
| A place counted with, near, or at a distance from another, as a tie. `location.description` keeps the words | hadith-2-asr-quba | عَلَى أَرْبَعَةِ أَمْيَالٍ، أَوْ نَحْوِهِ |
| Which place a name stands for, when scholars differ | ibn-kathir-2-quba | وقال الآخر: هو مسجد قباء |
| A place that a hadith only mentions | hadith-1-hawd | كَمَا بَيْنَ الْمَدِينَةِ وَصَنْعَاءَ |
| Alliance (حلف) with a person. `AFFILIATED_WITH` holds it with a tribe | saad-2-abu-marthad | حليف حمزة بن عبد المطّلب |
| An ayah that came down about a group | ibn-kathir-2-quba | نزلت هذه الآية في أهل قباء |
| Age at an event | saad-1-ibn-khawlah | وهو ابن خمسٍ وعشرين سنة |
| Dowry, guardian and envoy of a marriage | siyar-2-umm-habibah | وَمَهَرَهَا أَرْبَعَةَ آلاَفِ دِرْهَمٍ |
| A scholar's verdict on a report or on another view | siyar-2-umm-habibah | قَبْرُهَا بِدِمَشْقَ، وَهَذَا لاَ شَيْءَ |
| A source that leaves someone out | saad-1-ibn-khawlah | ولم يذكره موسى بن عقبة |
| Who passes a sentence on. `SPOKEN_BY` holds its speaker | sira-1-dimad | قَالَ فَقَالَ: أَعِدْ عَلَيَّ كَلِمَاتِكَ |

## What the format needs before a real book

- Say that `بدر` in «شهد بدرا» is an event. Its place comes from the event's own record.
- Give one word for a view with no named holder («قيل»), so the views can be found together.
- Say which direction each relation runs, with an example.
- Leave links inside chains to the script, as the plan already does.
