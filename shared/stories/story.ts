import type { AppCite, AppPersonLink } from '../battles/battle';
import { sceneSlots, speakerLabel, type SceneLine } from '../hadith';
import { num } from '../quran/arabicNumber';
import { surahName } from '../quran/surahNames';
import surahRows from '../data/quran/surahs.json';

export type AppTurn = { lead?: string; text: string; speaker?: { name: string; person?: string; who?: string }; witness?: AppCite };

export type AppStoryMoment = { title: string; text: string; people: AppPersonLink[];
  turns?: AppTurn[] };

export type AppReport = { isnad?: string; moments: AppStoryMoment[]; grading?: string; cite: string; url: string };

export type AppStoryAyat = { kind: 'REVEALED_ABOUT' | 'RECITED'; label: string; from: string; to: string; refs: AppCite[]; reports: AppReport[];
  about?: AppPersonLink;
  others?: { text: string; refs: AppCite[] }[] };

export type StoryPage = 'before' | number;

export type StoryWhenApp = { pages: StoryPage[]; refs: AppCite[] };

export type AppStory = {
  slug: string;
  name: string;
  chapter: string;
  when?: StoryWhenApp;
  place?: { value: string; refs: AppCite[] };
  tags: string[];
  people: AppPersonLink[];
  reports: AppReport[];
  ayat: AppStoryAyat[];
};

export function rangeName(from: string, to: string): string {
  const [surah, first] = from.split(':').map(Number);
  const last = Number(to.split(':')[1]);
  return `${surahName(surah)} ${num(first)}${last === first ? '' : `–${num(last)}`}`;
}

export const drawnReport = (report: AppReport) => report.moments.every(moment => moment.turns?.length);

const spaced = (text: string) => text.split(/\s+/u).filter(Boolean).join(' ');

export function drawnRoute(report: AppReport, routes: readonly { text: string }[]): number {
  if (!drawnReport(report)) return -1;
  const told = spaced([report.isnad ?? '', ...report.moments.map(moment => moment.text)].join(' '));
  return routes.findIndex(route => spaced(route.text) === told);
}

export const speakerChip = (report: AppReport, name: string) => {
  const who = report.moments.flatMap(moment => moment.turns ?? []).find(turn => turn.speaker?.name === name && turn.speaker.who)?.speaker!.who;
  return who ? `${speakerLabel(name)}، ${who}` : speakerLabel(name);
};

export const reportLines = (report: AppReport): SceneLine[] => report.moments.flatMap(moment => moment.turns ?? []).map(turn =>
  turn.speaker
    ? { kind: 'turn', speaker: turn.speaker.name, ...(turn.speaker.person ? { agent: turn.speaker.person } : {}), text: turn.text, ...(turn.lead ? { lead: turn.lead } : {}) }
    : { kind: 'narration', text: turn.text });


export const reportSlots = (lines: SceneLine[], count: number) => sceneSlots([{ ordinal: 0, lines }], count)[0];

export function reportHadith(report: { url?: string }): { book: 'bukhari' | 'muslim'; n: number } | undefined {
  const found = report.url ? /sunnah\.com\/(bukhari|muslim):(\d+)$/u.exec(report.url) : null;
  return found ? { book: found[1] as 'bukhari' | 'muslim', n: Number(found[2]) } : undefined;
}

export const storyReportItem = (story: Pick<AppStory, 'slug'>, at: number) => `${story.slug}-${at}`;

export function storyReportAt(stories: readonly AppStory[], item: string): { story: AppStory; report: AppReport } | undefined {
  const split = item.lastIndexOf('-');
  const story = stories.find(each => each.slug === item.slice(0, split));
  const report = story?.reports[Number(item.slice(split + 1))];
  return story && report ? { story, report } : undefined;
}

export const whenName = (story: Pick<AppStory, 'when'>) =>
  story.when?.pages.map(page => (page === 'before' ? 'قبل الهجرة' : `السنة ${num(page)}`)).join(' أو ');

export const revealedIn = (ayat: Pick<AppStoryAyat, 'kind'>) => ayat.kind === 'REVEALED_ABOUT';

export function ayatOf(from: string, to: string): string[] {
  let [surah, ayah] = from.split(':').map(Number);
  const keys = [from];
  while (keys[keys.length - 1] !== to && surah <= 114) {
    if (ayah < (surahRows.find(row => row.number === surah)?.numberOfAyat ?? 0)) ayah++;
    else { surah++; ayah = 1; }
    keys.push(`${surah}:${ayah}`);
  }
  return keys;
}
