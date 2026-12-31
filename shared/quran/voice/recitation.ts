import type { RecitePosition } from '../recite';
import { reciteView, spokenSteps, type PageModel, type SpokenStep } from '../recitePage';
import type { createFollower, WordEvent, WordVerdict } from './follower';
import type { Place, SoundBook } from './place';

export type SaidWord = { key: string; place: number; heard: WordVerdict };
type Current = { model: PageModel; position: RecitePosition; steps: SpokenStep[]; stepOfWord: number[]; decided: number; passed: number };

export function createRecitation({ follower, basmala, book, found }: {
  follower: Pick<ReturnType<typeof createFollower>, 'follow'>; basmala: readonly string[]; book: () => SoundBook; found: (place: Place) => void;
}) {
  let now: Current | null = null;
  let moved = false;
  const past: SpokenStep[] = [];

  const goTo = (model: PageModel, position: RecitePosition) => {
    const before = now;
    if (before?.model === model && before.position === position) return;
    const steps = spokenSteps(model, position, basmala);
    const untouched = !position.shown && !position.words;
    const again = before?.model === model && untouched;
    const seeks = !moved && (again || !before) && untouched && position.start === model.order[0]
      ? { book: book(), here: position.start, found: (place: Place) => { moved = true; found(place); } } : null;
    now = { model, position, steps, stepOfWord: steps.flatMap((step, at) => step.words.map(() => at)), decided: 0, passed: 0 };
    follower.follow(steps.flatMap(step => step.words), { fresh: before?.position !== position && !moved, waits: moved || again, seeks });
    moved = false;
  };

  const said = (events: readonly WordEvent[]): SaidWord[] => events.flatMap(({ word, heard }) => {
    if (!now) return [];
    const step = word < 0 ? past.at(word) : now.steps[now.stepOfWord[word]];
    if (!step) return [];
    if (word >= 0) { past.push(step); now.decided++; }
    return step.place === null ? [] : [{ key: step.key, place: step.place, heard }];
  });

  const advance = (): { position: RecitePosition; ayat: string[]; ended: boolean } | null => {
    if (!now) return null;
    const { model, steps, stepOfWord, decided } = now;
    const reached = decided >= stepOfWord.length ? steps.length : stepOfWord[decided];
    const ayat: string[] = [];
    let position = now.position;
    for (; now.passed < reached; now.passed++) {
      const next = reciteView(model, position).nextWord();
      if (!next) break;
      if (next.shown && next.shown !== position.shown) ayat.push(next.shown);
      position = next;
    }
    if (position === now.position) return null;
    now.position = position;
    return { position, ayat, ended: !reciteView(model, position).upcoming };
  };

  return { goTo, said, advance };
}
