import storiesDataFile from '../data/events/stories.json';
import battlesData from '../data/battles/battles.json';
import type { AppBattle, AppPersonLink } from '../battles/battle';
import type { AppStory } from '../stories/story';
import { yearQuestion, placeQuestion, recitationQuestion, sequenceQuestions, revealedQuestion, SIRA } from './siraBuilder';
import surahRows from '../data/quran/surahs.json';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import { citeSource } from './sources';
import { dataOf } from '../appData';
import { once } from '../once';


export { openingCut, tailCut, SIRA } from './siraBuilder';
export const SIRA_NAME = 'السيرة والغزوات';

const allStories = () => dataOf(storiesDataFile) as AppStory[];
const BATTLES = battlesData as AppBattle[];

const recitedSurahs = once(() => new Set(allStories().flatMap(story => story.ayat.filter(ayat => ayat.label.startsWith('ما قرأه')).map(ayat => Number(ayat.from.split(':')[0])))));

function recited(story: AppStory, random: Random) {
  return story.ayat.filter(ayat => ayat.label.startsWith('ما قرأه')).map(ayat => {
    const refs = [...ayat.refs, ...(ayat.others ?? []).flatMap(other => other.refs)];
    return recitationQuestion({
      slug: story.slug, name: story.name, start: ayat.from, end: ayat.to,
      reading: ayat.label.replace(/^ما قرأه\s*/, ''), others: (ayat.others ?? []).map(other => other.text),
      sources: refs.map(citeSource),
    }, (n, _from, to) => !recitedSurahs().has(n) && surahRows[n - 1].numberOfAyat >= to, random);
  });
}

const named = (): AppPersonLink[] => {
  const all = [...allStories().flatMap(story => story.people), ...BATTLES.flatMap(battle => battle.moments.flatMap(moment => moment.people))];
  return [...new Map(all.map(person => [person.slug, person])).values()].filter(person => person.slug !== 'prophet-muhammad');
};

function revealedAbout(story: AppStory, random: Random) {
  return story.ayat.filter(ayat => ayat.label.startsWith('نزل فيه')).map(ayat => {
    const about = ayat.about;
    if (!about) return null;
    const inStory = new Set(story.people.map(person => person.slug));
    const wrong = named().filter(person => !inStory.has(person.slug)).map(person => person.name);
    return revealedQuestion(story.slug, ayat.from, ayat.to, about.name, wrong, ayat.refs.map(citeSource), random);
  });
}

function battleYear(battle: AppBattle, random: Random) {
  const year = battle.year;
  if (!year) return null;
  return yearQuestion(battle.slug, battle.name, year.value, BATTLES.flatMap(other => other.year ? [other.year.value] : []), year.refs.map(citeSource), random);
}

function battlePlace(battle: AppBattle, random: Random) {
  const place = battle.place;
  if (!place?.tied) return null;
  return placeQuestion(battle.slug, battle.name, place.name, BATTLES.flatMap(other => other.place?.tied ? [other.place.name] : []), place.refs.map(citeSource), random);
}

export function siraQuestions(random: Random): ChoiceQuestion[] {
  const all = [
    ...allStories().flatMap(story => [
      ...recited(story, random),
      ...revealedAbout(story, random),
      ...story.reports.slice(0, 1).flatMap(report =>
        sequenceQuestions(story.name, story.slug, report.moments, {
          ...citeSource({ text: '', cite: report.cite, url: report.url }), url: report.url,
        }, random)),
    ]),
    ...BATTLES.flatMap(battle => [
      battleYear(battle, random),
      battlePlace(battle, random),
    ]),
  ];
  return shuffle(all.filter((question): question is ChoiceQuestion => question !== null), random);
}

export const siraQuiz: ChoiceKind = {
  id: SIRA,
  name: SIRA_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => siraQuestions(random).slice(0, limit),
  count: () => siraQuestions(Math.random).length,
};
