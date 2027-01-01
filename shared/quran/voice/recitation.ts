import type { RecitePosition } from '../recite';
import { reciteView, spokenSteps, type PageModel, type SpokenStep } from '../recitePage';
import type { createFollower, WordEvent, WordVerdict } from './follower';
import { soundBook, type SoundBook } from './place';

export type SaidWord = { key: string; place: number; heard: WordVerdict };
type Current = { model: PageModel; position: RecitePosition; steps: SpokenStep[]; stepOfWord: number[]; decided: number; passed: number };

export function createRecitation({ follower, basmala, book, found }: {
  follower: Pick<ReturnType<typeof createFollower>, 'follow'>; basmala: readonly string[]; book: () => SoundBook; found: (key: string) => void;
}) {
  let now: Current | null = null;
  let moved = false;
  const past: SpokenStep[] = [];

  const near = (...models: PageModel[]) => {
    const keys = new Set(models.flatMap(({ order }) => order));
    return soundBook(book().ayat.filter(({ key }) => keys.has(key)));
  };
  const seekIn = (places: SoundBook, here: string) => ({ book: places, here, found: (key: string) => { moved = true; found(key); } });

  const anywhere = (here = '') => () => seekIn(book(), here);

  const listenAgain = (model: PageModel) => follower.follow([], { fresh: false, seeks: seekIn(near(model), ''), anywhere: anywhere() });

  const goTo = (model: PageModel, position: RecitePosition) => {
    const before = now;
    if (before?.model === model && before.position === position) return;
    const steps = spokenSteps(model, position, basmala);
    const untouched = !position.shown && !position.words;
    const again = before?.model === model && untouched;
    const turned = !!before && before.model !== model;
    const first = steps[0]?.key;
    const seeks = !moved && !position.gaps && first && (turned || untouched) ? seekIn(turned ? near(before.model, model) : book(), first) : null;
    now = { model, position, steps, stepOfWord: steps.flatMap((step, at) => step.words.map(() => at)), decided: 0, passed: 0 };
    if (!steps.length && !position.gaps) { moved = false; listenAgain(model); return; }
    follower.follow(steps.flatMap(step => step.words), { fresh: before?.position !== position && !moved, waits: moved || again, seeks, anywhere: position.gaps ? null : anywhere(first), spares: steps.flatMap(step => step.words.map(() => step.place === null)) });
    moved = false;
  };

  const said = (events: readonly WordEvent[]): SaidWord[] => events.flatMap(({ word, heard }) => {
    if (!now) return [];
    const step = word < 0 ? past.at(word) : now.steps[now.stepOfWord[word]];
    if (!step) return [];
    if (word >= now.decided) { past.push(step); now.decided++; }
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
    const ended = !reciteView(model, position).upcoming;
    if (ended) listenAgain(model);
    return { position, ayat, ended };
  };

  return { goTo, said, advance };
}
