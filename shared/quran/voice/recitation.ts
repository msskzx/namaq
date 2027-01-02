import type { RecitePosition } from '../recite';
import { reciteView, spokenSteps, type PageModel, type SpokenStep } from '../recitePage';
import type { createFollower, WordEvent, WordVerdict } from './follower';
import { soundBook, type SoundBook } from './place';

export type SaidWord = { key: string; place: number; heard: WordVerdict };
type Current = { model: PageModel; position: RecitePosition; steps: SpokenStep[]; stepOfWord: number[]; decided: number; passed: number };

const RUN_UP_WORDS = 25;
export type OneAyah = { key: string; before: readonly string[] };

export function createRecitation({ follower, basmala, book, found, only }: {
  follower: Pick<ReturnType<typeof createFollower>, 'follow'>; basmala: readonly string[]; book: () => SoundBook; found: (key: string) => void;
  only?: OneAyah;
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

  const goToOnly = ({ key, before }: OneAyah, model: PageModel, position: RecitePosition) => {
    const stepsFrom = (from: RecitePosition) => spokenSteps(model, from, basmala).filter(step => step.key === key);
    const steps = stepsFrom(position);
    const words = steps.flatMap(step => step.words);
    const ayah = stepsFrom({ start: key, shown: null, words: 0 }).flatMap(step => step.words);
    const given = ayah.slice(0, ayah.length - words.length);
    const runUps = [given, ...(before.length ? [[...before.slice(-RUN_UP_WORDS), ...given]] : [])].filter(runUp => runUp.length);
    now = { model, position, steps, stepOfWord: steps.map((_, at) => at), decided: 0, passed: 0 };
    follower.follow(words, { fresh: true, after: runUps });
  };

  const goTo = (model: PageModel, position: RecitePosition) => {
    const before = now;
    if (before?.model === model && before.position === position) return;
    if (only) { goToOnly(only, model, position); return; }
    const steps = spokenSteps(model, position, basmala);
    const untouched = !position.shown && !position.words;
    const again = before?.model === model && untouched;
    const turned = !!before && before.model !== model;
    const first = steps[0]?.key;
    const seeks = !moved && !position.gaps && first && (turned || untouched) ? seekIn(turned ? near(before.model, model) : book(), first) : null;
    now = { model, position, steps, stepOfWord: steps.flatMap((step, at) => step.words.map(() => at)), decided: 0, passed: 0 };
    if (!steps.length && !position.gaps) { moved = false; listenAgain(model); return; }
    follower.follow(steps.flatMap(step => step.words), { fresh: before?.position !== position && !moved, waits: moved || again, seeks, anywhere: position.gaps ? null : anywhere(first), spares: steps.flatMap(step => step.words.map(() => step.place === null)), openings: steps.flatMap(step => step.words.map(() => step.place === 0)) });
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
    if (only) return { position, ayat, ended: position.shown === only.key };
    const ended = !reciteView(model, position).upcoming;
    if (ended) listenAgain(model);
    return { position, ayat, ended };
  };

  return { goTo, said, advance };
}
