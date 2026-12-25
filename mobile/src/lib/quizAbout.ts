import { dhikrById } from '@shared/adhkar';
import { placeRuns } from '@shared/quran/branches';
import { surahName } from '@shared/quran/surahNames';
import { adhkarTimes } from '@shared/quiz/adhkar';
import { questionAyat } from '@shared/quiz/choiceKinds';
import { groupName } from '@shared/tarajimGroups';
import { battleOf } from './battles';
import { fortyEntry } from './hadith';
import type { SoloQuestion } from './quiz';
import { storyOf } from './stories';
import { findPerson, sentenceName } from './tarajim';

const PLACES = 2;
const QUOTED = /«([^»]+)»/u;

const people = (slugs: (string | undefined)[]) => {
  const found = slugs.flatMap(slug => (slug ? findPerson(slug) ?? [] : []));
  return found.map(sentenceName).join(' و');
};

function places(ayat: string[]) {
  const runs = placeRuns(ayat);
  return runs.slice(0, PLACES).map(run => `${surahName(run.surah)} ${run.ayat}`).join(' و') + (runs.length > PLACES ? ' وغيرهما' : '');
}

export function quizAbout(question: SoloQuestion): string | undefined {
  const ayat = questionAyat(question);
  if (ayat.length) return places(ayat);
  if (!('look' in question)) return;
  if (question.order) return `من ${surahName(Number(question.order[0]))} إلى ${surahName(Number(question.order.at(-1)))}`;
  const { look, note, sources, promptArabic } = question;
  switch (look.view) {
    case 'person': return people([look.mark?.tie, look.slug]);
    case 'nasab': return people(look.slugs);
    case 'group': return groupName(look.title);
    case 'battle': return battleOf(look.slug)?.name;
    case 'story': return storyOf(look.slug)?.name;
    case 'order': return look.mark ? `سورة ${surahName(look.mark)}` : undefined;
    case 'hadith': return look.mark ? fortyEntry(look.mark)?.heading : undefined;
    case 'sahih': return sources[0]?.at;
    case 'terms': return look.mark;
    case 'tuhfa': case 'bayquniyya': return note?.label;
    case 'dhikr': { const item = dhikrById(look.id); return item && adhkarTimes(item); }
    case 'lexicon': return QUOTED.exec(promptArabic)?.[1];
    default: return;
  }
}
