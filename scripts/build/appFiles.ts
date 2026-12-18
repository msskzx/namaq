// see docs/data-pipelines.md

interface Built {
  readonly built: string;
  readonly mobile?: true;
}

interface Reviewed {
  readonly reviewed: string;
}

interface Authored {
  readonly authored: string;
}

export type AppFile = Built | Reviewed | Authored;

export const APP_FILES: Record<string, AppFile> = {
  'data/books/*.json': { built: 'books:files' },
  'data/hadith/sahih/*.json': { built: 'hadith:sahihayn' },
  'mobile/src/lib/treeSizes.json': { built: 'tree-sizes', mobile: true },
  'mobile/src/lib/rahmanSizes.json': { built: 'rahman-sizes', mobile: true },
  'shared/adhkar/author-excerpts.json': { authored: "copied from each adhkar book's pinned turath file; npm run adhkar:check compares it with the second witness" },
  'shared/data/battles/battles.json': { built: 'battles:app' },
  'shared/data/battles/land.json': { built: 'battles:land' },
  'shared/data/battles/moments.json': { built: 'battles:app' },
  'shared/data/events/life.json': { built: 'battles:app' },
  'shared/data/events/stories.json': { built: 'battles:app' },
  'shared/data/hadith/bayquniyya.json': { built: 'hadith:bayquniyya' },
  'shared/data/hadith/bukhari.json': { built: 'hadith:sahihayn' },
  'shared/data/hadith/forty.json': { built: 'hadith:forty' },
  'shared/data/hadith/ibnRajab.json': { built: 'hadith:forty' },
  'shared/data/hadith/muslim.json': { built: 'hadith:sahihayn' },
  'shared/data/hadith/sahihLinked.json': { built: 'hadith:linked' },
  'shared/data/hadith/units.json': { built: 'model:app-hadith' },
  'shared/data/lexicon/mukhtar.*': { built: 'lexicon:mukhtar' },
  'shared/data/links.json': { built: 'battles:app' },
  'shared/data/places.json': { built: 'battles:app' },
  'shared/data/quiz/example.json': { authored: 'the one worked example the quiz explainer shows' },
  'shared/data/quran/ayahQuizzes.json': { built: 'quran:ayah-quizzes' },
  'shared/data/quran/balaghaTerms.*': { built: 'quran:balagha-terms' },
  'shared/data/quran/bookPages.json': { built: 'quran:book-pages' },
  'shared/data/quran/branchVerdicts.json': { reviewed: 'quran:card-apply' },
  'shared/data/quran/compareCards.*': { built: 'quran:compare-cards' },
  'shared/data/quran/compareViews.json': { authored: "the owner's choice of view for each compare card, with the reason" },
  'shared/data/quran/gharib.*': { built: 'quran:gharib' },
  'shared/data/quran/gharibWords.json': { built: 'quran:gharib-words' },
  'shared/data/quran/irab.*': { built: 'quran:irab' },
  'shared/data/quran/itqanBalagha.*': { built: 'quran:itqan-balagha' },
  'shared/data/quran/mufradat.*': { built: 'quran:gharib' },
  'shared/data/quran/mushaf/*.json': { built: 'quran:mushaf' },
  'shared/data/quran/mushaf/index.ts': { authored: 'imports the 604 mushaf pages by number' },
  'shared/data/quran/mutashabih.json': { built: 'quran:mutashabih' },
  'shared/data/quran/mutashabihAnswers.*': { built: 'quran:mutashabih-answers' },
  'shared/data/quran/mutashabihQuotes.*': { built: 'quran:mutashabih-quotes' },
  'shared/data/quran/qiraat.json': { built: 'quran:qiraat' },
  'shared/data/quran/rahmanHadith.json': { built: 'quran:rahman-scene' },
  'shared/data/scenes/umarHadith.json': { built: 'scenes:umar' },
  'shared/data/quran/recitationSizes.json': { built: 'quran:recitation-sizes' },
  'shared/data/quran/surahTopics.json': { built: 'quran:topics' },
  'shared/data/quran/surahs.json': { authored: 'surah names, ayah counts and first pages; no builder writes it' },
  'shared/data/quran/tafsirSadi.json': { built: 'quran:tafsir' },
  'shared/data/quran/tanasubTrees.json': { built: 'quran:compare-cards' },
  'shared/data/quran/trees.json': { built: 'quran:branches' },
  'shared/data/quran/twinVerdicts.json': { built: 'quran:compare-cards' },
  'shared/data/quran/wordKeys.json': { built: 'quran:similar' },
  'shared/data/quran/words.json': { built: 'quran:lemmas' },
  'shared/data/siyarQuotes.json': { built: 'siyar:cites' },
  'shared/data/tarajim/namesQuizSkip.json': { authored: 'titles the quiz leaves out, each with its source' },
  'shared/data/tarajim/nasabSlips.json': { authored: "where a nasab stops for a printing slip or a disputed link, each with its source" },
  'shared/data/tarajim/people.json': { built: 'model:app-people' },
  'shared/data/tarajim/tarjama.json': { built: 'model:app-people' },
  'shared/data/tarajim/virtueQuizSkip.json': { authored: 'virtues the quiz leaves out, each with its reason' },
  'shared/feedLists.json': { built: 'model:quiz-pools' },
  'shared/peoplePairs.json': { built: 'model:people-pairs' },
  'shared/quiz/pools.json': { built: 'model:quiz-pools' },
  'shared/quran/mutashabih/categories.json': { authored: 'the rules that sort compare cards into categories' },
  'shared/quran/mutashabih/evidence.json': { authored: 'the cases the mutashabih books discuss, each with its book place; quran:mutashabih and quran:mutashabih-answers read it' },
  'shared/tajwid/tuhfat-al-atfal.json': { authored: 'the poem as transcribed from its named edition' },
  'shared/tarajimTiePairs.json': { built: 'model:app-people' },
};

const segment = (part: string) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]+');
const patternOf = (key: string) => new RegExp(`^${segment(key)}$`);

export function entryFor(path: string): string | undefined {
  return Object.keys(APP_FILES).find(key => patternOf(key).test(path));
}
