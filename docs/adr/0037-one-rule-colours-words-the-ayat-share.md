# 0037. One rule colours words the ayat share

The tree, the matrix and the compare cards each decided on their own whether two words were the same. The tree drew a word its ayat write differently in amber ([0035](0035-a-tree-node-shows-words-only-as-the-mushaf-writes-them.md)). The matrix compared words after `spell` dropped some marks, and gave any other difference the root colour, so لَعْنَةُ in al-Baqarah 161 and لَعْنَةَ in Al Imran 87 were purple there and amber in the tree. The compare cards folded the engine's `letters` level into `exact`, so the same pair was terracotta there.

The owner chose (2026-11-14) one rule for every view, in `likeness` in `shared/quran/wordMatch.ts`:

- `exact`: the words are written alike, tatweel aside. A tanween written with the mushaf's sign for how it joins the next word (U+0657, U+065E, U+0656) counts as the plain tanween (U+064B, U+064C, U+064D): the owner chose (2026-12-07) that حَكِيمًا in al-Fath 4 and حَكِيمٗا in al-Fath 7 are the same word, since only what follows changes the sign. Each ayah still shows its own sign.
- `written`: the same letters after `normalizeWord`, written differently. This covers a case ending, the hamza of an alif (`normalizeWord` folds أ, إ, آ and ٱ, not ؤ or ئ), an idgham shadda and a tanween of another kind, the marks 0035 already counts.
- `root`: shared by root or lemma only.

`sharedByAll` returns `written` beside `exact` and `rooted`, and each link carries its `kind`. Compare cards keep their stored marks and find written pairs when they draw, with `writtenLinks`, partners of a one-to-many card included, so `compareCards.js` is not regenerated.

A small word («من», «لا», a preposition, a pronoun) says nothing about two ayat because it lines up. The owner asked (2026-12-12) that such words are not matched on their own. `phraseLinks` in `shared/quran/phraseLinks.ts` decides it once, for the trees, the matrix, the openings and the compare cards. It splits the aligned words of two ayat into runs that stand side by side in both, and keeps a run if one of these holds:

- it has a word with a root, or a rootless name or noun («موسى», «سندس»);
- it has three words or more;
- it opens both ayat;
- it is one of the two ayat whole;
- it stands before or after a kept run, with no more words between them in either ayah than the run itself has. So «ومن شر حاسد إذا» still links «إذا» in al-Falaq 3 and 5, and «إن الله غفور رحيم» in al-Baqarah 173 links «إن» with «فإن» in «فإن ربك غفور رحيم», al-An'am 145.

The words before and after are looked for twice: among the words lined up in order, and among the rooted words as they are finally linked. «اهتدى» in al-Zumar 41 lines up with «يهتدي» in al-Isra 15 but is linked to «اهتدى» there, and «فمن» against «من» goes with it.

An added or changed «و» or «ف» at the front of a small word is a real difference between the ayat, so it takes the changed colour where the word stands by a shared phrase, and none where the two words only line up.

If no run is kept, two small words side by side are what the ayat share («في ذلك» in Qaf 37 and al-Fajr 5), so those runs stay. A rooted word still matches anywhere in the ayah. A small word that differs inside a phrase, «من كل أمة» in al-Nahl 84 against «في كل أمة» in al-Nahl 89, stays unmarked between marked words, and the gap shows the difference. Links a reader added by hand in `compareLinks.json` skip this rule. `compareCards.js` stores the marks after the rule, so it is regenerated when the rule changes.

A book card can name one ayah in one surah and two in another. Those cards compare whole passages, not the first ayah with the first and the second with the second. Without that, «وملإيه» was linked in al-A'raf 103 and Yunus 75 and not in Hud 97, where it falls in the second ayah.

The colours follow a setting, by kind (the default), one colour, or none. The app's `usePalette` puts them in `palette.marks`; the website sets `<html data-marks>`, which `theme.css` reads into `--mark-exact`, `--mark-written` and `--mark-root`. With none, a word keeps its text's colour.

The legend names each colour with the kind of difference al-Zarkashi gives in al-Burhan: «الإدغام وتركه» for written differently, «الجمع والإفراد» and «إبدال كلمة بأخرى» for a shared root, «الزيادة والنقصان» for a word only some ayat have. Labelling each difference on a card, with the books' own cases, is later work.
