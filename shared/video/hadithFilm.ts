import { bookText } from '../bookText';
import { bubbleSides, sceneSpeakers, speakerLabel } from '../hadith';
import { sceneText, type Told } from '../hadith/reportText';
import { reportSlots } from '../stories/story';

export type FilmBlock =
  | { kind: 'narration'; words: string[]; isnad?: number; tail?: true }
  | { kind: 'turn'; lead: string[]; words: string[]; who: string; start: boolean; tail?: true };

export type FilmCast = { who: string; label: string; slot: number };

export type HadithFilm = { title: string; source: string; cast: FilmCast[]; blocks: FilmBlock[] };

export const FILM_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

const wordsOf = (text: string) => text.split(/\s+/u).filter(Boolean);

export function hadithFilm(told: Told, title: string, source: string, slotCount: number): HadithFilm {
  const { isnad, lines, blocks, tailLine } = sceneText(told);
  const slots = reportSlots(lines, slotCount);
  const sides = bubbleSides(lines);
  const agents = new Map(lines.filter(line => line.kind === 'turn' && line.speaker).map(line => [line.speaker!, line.agent]));
  const cast = sceneSpeakers(lines).map(({ who, speaker }) => ({ who, label: speakerLabel(speaker, agents.get(speaker)), slot: slots.get(speaker) ?? 0 }));
  const tailAt = tailLine ? blocks.findIndex(block => block.line >= tailLine) : -1;
  const film: FilmBlock[] = blocks.map((block, i) => {
    const tail = i > 0 && i === tailAt ? { tail: true as const } : {};
    return block.kind === 'narration'
      ? { kind: 'narration', words: wordsOf(bookText(block.text.text)), ...tail }
      : { kind: 'turn', lead: block.lead ? wordsOf(bookText(block.lead.text)) : [], words: wordsOf(bookText(block.text.text)), who: lines[block.line]?.agent ?? block.speaker ?? '', start: !sides[block.line], ...tail };
  });
  const chain = isnad ? wordsOf(bookText(isnad.text)) : [];
  const [first, ...rest] = film;
  const opened: FilmBlock[] = !chain.length ? film
    : first?.kind === 'narration' ? [{ ...first, words: [...chain, ...first.words], isnad: chain.length }, ...rest]
      : [{ kind: 'narration', words: chain, isnad: chain.length }, ...film];
  return { title, source, cast, blocks: opened };
}

export const filmWords = (film: Pick<HadithFilm, 'blocks'>) =>
  film.blocks.flatMap(block => (block.kind === 'narration' ? block.words : [...block.lead, ...block.words]));
