# Language questions from Mukhtar al-Sihah

Owner, 2026-12-07 (thread «Add a synonyms quiz question type»): beginner questions on Arabic, as ordinary
choice kinds in the solo and group quizzes, not a new game. Every question stands on one line of al-Razi's
Mukhtar al-Sihah, quoted as printed; the hint is the word's entry (`MukhtarCard`). Owner approved the
samples in `/mnt/project-files/language-quiz/samples.md` and asked for all seven kinds, built in three parts:

1. «ما ضدّها؟» (opposites, «(X) ضِدُّ Y») and «ما اسمه؟» (a young animal, a sound, a place: «(X) وَلَدُ / صَوْتُ / مَوْضِعُ / مَأْوَى …»). `shared/quiz/lexiconPairs.ts`.
2. «من معانيها» (a word and one gloss al-Razi gives it in one word, «(الضَّيْغَمُ) الْأَسَدُ»), «بمعنى واحد» (pick every word
   he glosses with the same word, as printed with its vowels, so «الْخَلْقُ» and «الْخُلُقُ» stay apart) and «لا واحد له من
   لفظه» (pick every word he says it of, among words he calls «جمع» of a singular that spells the same root).
   `shared/quiz/lexiconMeaning.ts`, `shared/quiz/lexiconSingular.ts`.
3. Definitions, vowelling and plurals.

The scans run at build time (`npm run model:quiz-pools`): `shared/quiz/pools.json` holds each line as places in its entry, never a copy of its words, and `pools.test.ts` keeps it equal to the scan.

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

## Meanings

Al-Razi often gives a common word a second sense in one word («(الْيَدُ) الْقُوَّةُ», «(الْحِجْرُ) الْعَقْلُ»), so the
question says «من معاني «X» في مختار الصحاح:», never «ما معنى X؟», which would make the gloss its only meaning.
A one-word gloss may follow al-Razi's vowelling («بِالْكَسْرِ», «بِفَتْحِ الْخَاءِ وَالدَّالِ», «بِوَزْنِ …»). Not read as a gloss: a
word in the genitive («وَأَصْلُ (النُّضُوبِ) الْبُعْدُ»), a verb after «قد» («وَقَدِ (الْتَحَى) الْغُلَامُ»), a word al-Razi
glosses with a word of its own root, grammar words («الاسم», «المصدر», «الذي», letter names), and «الْمَعْرُوفُ» («(الْخُرْجُ) الْمَعْرُوفُ»: the well-known thing, not a meaning). «بمعنى واحد» asks «أيّ هذه يأتي بمعنى …؟» for the same reason as «من معاني».

Wrong meanings stay two steps away from the asked word and the answer in the graph of al-Razi's one-word
glosses (word to gloss, either way) and the opposite pairs' `SAME_SIDE` groups, so «الرعب» is never offered
when the answer is «الخوف», since al-Razi glosses «الْفَرَقُ» and «الْوَجَلُ» with it too. Every choice in a pick-all
question shows its own line after the answer (`whereOf`).

«لا واحد له من لفظه» leaves out «وَقِيلَ: هُوَ جَمْعٌ لَا وَاحِدَ لَهُ…» (a reported view) and al-Razi's general rule
«أسماء الجموع التي لا واحد لها من لفظها». A wrong choice is a word he calls «جمع» of a singular that spells
the same root («(السَّفِينُ) جَمْعُ سَفِينَةٍ»); «(النِّسْوَانُ) جَمْعُ امْرَأَةٍ» is left out, since its singular is of another word, and so is «(الْوُلْدُ) جَمْعُ وَلَدٍ», spelled as its singular. The line may carry his vowelling or «أيضا» before «جمع» («(الطِّوَالُ) بِالْكَسْرِ جَمْعُ طَوِيلٍ»).
