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
3. «كيف يُضبط؟» (the vowel al-Razi gives a word's first letter), «ما جمعها؟» (the plurals he gives a word) and «ما معناها؟»
   (a definition of two words or more, half of them asked from the word and half from the meaning). `shared/quiz/lexiconVowel.ts`, `shared/quiz/lexiconPlural.ts`,
   `shared/quiz/lexiconDefinition.ts`.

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

## Vowelling, plurals and definitions

The three kinds share one rule for the text after the word (`MEANING` and `plainMeaning` in `lexiconVowel.ts`): it is one
clause, cut before what al-Razi adds after it («وَبَابُهُ», «وَقُرِئَ», «قِيلَ», «وَحَكَى», «فَإِذَا», «وَقَوْلُهُ تَعَالَى», «وَفِي الْحَدِيثِ», «وَلَكَ أَنْ تُشَدِّدَ»,
a second vowelling «وَبِسُكُونِهَا»), never before a bracketed word that continues it, never ending on «الَّذِي» or «مِنْ», never
holding a vowelling or spelling note («بِالْحَاءِ»), a note of his («لُغَةٌ», «لُغَتَانِ», «اسْمُ جِنْسٍ», «قَالَ»), «مِنْهُ» pointing back,
or the asked word itself. The text must not spell the entry's root, which would hand over the word («الْجِدُّ ضِدُّ الْهَزْلِ»
under جدد; a root that doubles its last letter is also matched with one copy, «الْحُبُّ» under حبب). The asked word must open a clause (start of the line, after a stop or after «وَ» not closing a bracket) and
be neither genitive nor accusative, so a word that is the object or the second part of another phrase is not read as
a headword.

«كيف يُضبط؟» shows the word bare, with the meaning from the same line so two words spelled alike stay apart
(«(الْجِزْعُ) بِالْكَسْرِ مُنْعَطَفُ الْوَادِي» and «الْجَزَعُ» against patience). The choices are always «بالفتح، بالكسر، بالضم», pick all:
where al-Razi gives two («بِفَتْحِ الْجِيمِ وَكَسْرِهَا») both are right. Only the first letter is asked: «بِكَسْرِ الْمِيمِ» counts only when
the named letter is the first and the only one of its kind in the word. A word is not asked when the same entry gives it another vowel in the same
sense: «وَالْفَتْحُ لُغَةٌ فِيهِ», «وَكَذَا (X) بِالْفَتْحِ», «بَعْضُهُمْ يَقُولُ: (X) بِالْفَتْحِ», «حَكَى …: X بِالْكَسْرِ» (`otherReading`). Al-Razi's
«وَالْعَامَّةُ تَقُولُهُ بِالْكَسْرِ» rejects that reading, so it does not count. A word whose printed vowel disagrees with
al-Razi's words is not asked, nor a word starting with a hamza letter (إ shows its kasra), nor a genitive word.

«ما جمعها؟» reads only «وَالْجَمْعُ / وَجَمْعُهُ (X) وَ(Y)» after the word with no other bracketed word between; «(X) جَمْعُ Y» says X is
the plural, so it is the other way round and is not read. Both the word and its plurals must spell the entry's root.
Right answers are all the plurals al-Razi lists (three at most shown); wrong ones are plurals he lists for other words,
so the root shows the answer, which the owner accepted (2026-12-07); a wrong plural that spells the asked word's root
is never offered. The plurals stop at the first word of another kind, so a headword after them («وَ(الْ…)») is not
swallowed. Each choice shows its own line after the answer.

«ما معناها؟» takes a definition of two to eight words that opens with a noun («ال…», «مَا», «ضَرْبٌ», «شَجَرٌ», «نَبْتٌ»…), so
fragments that lean on the line before («لِلشَّاةِ وَغَيْرِهَا», «فَإِنْ قُلْتَ») are left out. Definitions starting with «ضد», «ولد»,
«صوت», «موضع» stay with their own kinds. The word-to-meaning question says «من معاني» as «من معانيها» does. A wrong
choice shares no content word with the answer's definition, and neither word appears in the other's definition. Each definition is
asked in one direction that never changes, so a question that was read stays the one shown.

A definition or a meaning held in `held.json` is not a wrong choice either, since it may carry a misprint. `ALSO_MEANS` and
`ALSO_NEAR` name the wrong choices a reader found to fit the asked word too.
