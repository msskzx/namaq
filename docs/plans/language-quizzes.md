# Language questions from Mukhtar al-Sihah

Owner, 2026-12-07 (thread «Add a synonyms quiz question type»): beginner questions on Arabic, as ordinary
choice kinds in the solo and group quizzes, not a new game. Every question stands on one line of al-Razi's
Mukhtar al-Sihah, quoted as printed; the hint is the word's entry (`MukhtarCard`). Owner approved the
samples in `/mnt/project-files/language-quiz/samples.md` and asked for all seven kinds, built in three parts:

1. «ما ضدّها؟» (opposites, «(X) ضِدُّ Y») and «ما اسمه؟» (a young animal, a sound, a place: «(X) وَلَدُ / صَوْتُ / مَوْضِعُ / مَأْوَى …»). `shared/quiz/lexiconPairs.ts`.
2. Meanings and synonyms (one-word glosses; pick-all for a thing's names) and «لا واحد له من لفظه».
3. Definitions, vowelling and plurals.

## Cuts

A quote is one unbroken stretch of the entry (owner, 2026-12-07: «المسكن: المنزل والبيت» out of
«بكسر الكاف المنزل والبيت وأهل الحجاز…» is a cut, not a deletion). Joining two pieces across a gap is
never done. The source line carries the stretch as a `Passage` too (`mukhtarStretch` in `shared/lexicon/mukhtar.ts`, which throws on anything that is not one stretch of the entry), so `Preserved` draws it. A gloss runs to the end of its clause: it stops at «،», «.», a new bracketed word, or the
words al-Razi uses to start a new remark (وقد، والجمع، وكذا، يقال، بفتح…), so «وَلَدُ النَّاقَةِ إِذَا فُصِلَ عَنْ أُمِّهِ» keeps its condition.

## Wrong choices

A wrong choice must be clearly wrong. Al-Razi sets many words against near-synonyms of each other
(«الحزن ضد السرور», «الترح ضد الفرح»), so a wrong choice drawn at random from other pairs can be a second
right answer. `SAME_SIDE` groups the words of the opposite pairs that mean nearly the same; a wrong choice
never shares a group with the answer or the asked word, and never is a word the book sets against the asked
word. The groups only remove choices; they state nothing to the reader.

«ما اسمه؟» never offers a second word al-Razi gives the same gloss («العجل» and «الفرقد» are both
«ولد البقرة»), and skips a word whose root its gloss spells («المخرج: موضع الخروج»).

The wrong choices of «ما ضدّها؟» share the answer's shape (است…، تفاعُل/تفعيل، مَفعَلة، إفعال، فُعلى), so
the answer is never the only masdar among plain nouns; a pair with fewer than three such choices is not asked.

Where al-Razi pairs words in order («(الْأَيْمَنُ) وَ(الْمَيْمَنَةُ) ضِدُّ الْأَيْسَرِ وَالْمَيْسَرَةِ»), a cut
of one half would pair the wrong words, so those lines are not asked. A gloss al-Razi gives in another's
name («وَقَالَ الْأَصْمَعِيُّ: (الْوَكْنُ) مَأْوَى الطَّائِرِ…») cites that name with the source.

Not asked: «الجبر/القدر» and «الحقيقة/المجاز» (a theological and a theoretical point, not beginner
vocabulary), «القبل/الدبر», «(الْجَهْلُ) ضِدُّ الْعَلَمِ» until our copy's «الْعَلَمِ» is checked against the
print (owner's open question, 2026-12-07), and «(السُّوقَةُ) ضِدُّ الْمَلِكَ» until its fatha after «ضِدُّ» is
checked the same way. The «فُعْلَى» words share the sides of their meanings: «الْحُسْنَى، النُّعْمَى، الْيُسْرَى» are
never offered against one another, nor «السُّوءَى، الْبُؤْسَى، الْعُسْرَى».
