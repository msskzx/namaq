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
  'mobile/src/lib/coverTitles.json': { built: 'covers' },
  'mobile/src/lib/titleSeals.json': { built: 'covers' },
  'mobile/src/lib/treeSizes.json': { built: 'tree-sizes', mobile: true },
  'mobile/src/lib/rahmanSizes.json': { built: 'rahman-sizes', mobile: true },
  'mobile/.appdata/namaq.json': { built: 'start', mobile: true },
  'shared/adhkar/author-excerpts.json': { authored: "copied from each adhkar book's pinned turath file; npm run graph:validate -- --only=adhkar compares it with the second witness" },
  'shared/data/battles/land.json': { built: 'battles:land' },
  'shared/data/battles/lands.json': { built: 'battles:lands' },
  'shared/data/battles/order.json': { built: 'battles:order' },
  'shared/data/hadith/bayquniyya.json': { built: 'hadith:bayquniyya' },
  'shared/data/quiz/endings.json': { authored: 'which words of other adhkar and hadiths are the wrong endings; docs/reviewed-quiz-questions.md' },
  'shared/data/quiz/example.json': { authored: 'the one worked example the quiz explainer shows' },
  'shared/data/quiz/held.json': { authored: 'the questions that wait, each with its reason; docs/reviewed-quiz-questions.md' },
  'shared/data/quiz/reviewed/*.json': { authored: 'the quiz questions two readers passed against their books; docs/reviewed-quiz-questions.md' },
  'shared/data/quran/ayahQuizzes.json': { built: 'quran:ayah-quizzes' },
  'shared/data/quran/balaghaTerms.*': { built: 'quran:balagha-terms' },
  'shared/data/quran/bookPages.json': { built: 'quran:book-pages' },
  'shared/data/quran/compareCards.*': { built: 'quran:compare-cards' },
  'shared/data/quran/compareViews.json': { authored: "the owner's choice of view for each compare card, with the reason" },
  'shared/data/quran/irab.*': { built: 'quran:irab' },
  'shared/data/quran/itqanBalagha.*': { built: 'quran:itqan-balagha' },
  'shared/data/quran/meaningBooks.json': { built: 'quran:gharib' },
  'shared/data/quran/mufradat.*': { built: 'quran:gharib' },
  'shared/data/quran/prophetStories.*': { built: 'quran:prophet-stories' },
  'shared/data/quran/mutashabihAnswers.*': { built: 'quran:mutashabih-answers' },
  'shared/data/quran/mutashabihQuotes.*': { built: 'quran:mutashabih-quotes' },
  'shared/data/quran/recitationSizes.json': { built: 'quran:recitation-sizes' },
  'shared/data/quran/surahTopics.json': { built: 'quran:topics' },
  'shared/data/quran/surahs.json': { authored: 'surah names, ayah counts and first pages; no builder writes it' },
  'shared/data/quran/tanasubTrees.json': { built: 'quran:compare-cards' },
  'shared/data/quran/twinVerdicts.json': { built: 'quran:compare-cards' },
  'shared/data/tarajim/namesQuizSkip.json': { authored: 'titles the quiz leaves out, each with its source' },
  'shared/data/tarajim/nasabSlips.json': { authored: "where a nasab stops for a printing slip or a disputed link, and a father another book adds to it, each with its source" },
  'shared/data/tarajim/otherYears.json': { authored: 'years other books give for what the year quiz asks, each with its book and page' },
  'shared/data/tarajim/virtueQuizSkip.json': { authored: 'virtues the quiz leaves out, each with its reason' },
  'shared/quran/mutashabih/categories.json': { authored: 'the rules that sort compare cards into categories' },
  'shared/quran/mutashabih/evidence.json': { authored: 'the cases the mutashabih books discuss, each with its book place; quran:mutashabih and quran:mutashabih-answers read it' },
  'shared/play/letterShapes.json': { authored: "the outlines of six letters of Amiri Bold (mobile/assets/fonts/Amiri-Bold.ttf), and the line a child's finger follows along each, drawn by hand over them" },
  'shared/scenes/drawn/*.json': { authored: "a drawn scene's pages, times and explained words; video/stories/scene.sh writes them" },
  'shared/scenes/live/wadiRivers.json': { authored: "the middle and width of the two river beds of the ar-Ra'd scene, row by row, drawn by hand; its painting (video/stories/wadi/paint.py) and its moving water both read them" },
  'mobile/src/components/scenes/drawn/*.places.json': { authored: "where each painted layer of a drawn scene lies in its sheet; video/stories/scene.sh writes them with the sheets" },
  'shared/quran/prophets/meanings.json': { authored: "the words explained on the prophets' scenes, each copied from the book it names; storyMeanings refuses one its book doesn't have" },
  'mobile/src/components/caliphs/places.json': { authored: "where each layer of the caliph scenes lies in its pack; video/stories/layers.mjs writes it with the packs" },
  'shared/tajwid/tuhfat-al-atfal.json': { authored: 'the poem as transcribed from its named edition' },
};

const segment = (part: string) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]+');
const patternOf = (key: string) => new RegExp(`^${segment(key)}$`);

export function entryFor(path: string): string | undefined {
  return Object.keys(APP_FILES).find(key => patternOf(key).test(path));
}
