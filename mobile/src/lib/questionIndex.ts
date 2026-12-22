import { useSyncExternalStore } from 'react';
import { entriesOf, searchedKinds, type QuestionEntry } from '@shared/quiz/questionSearch';
import type { ChoiceKind } from '@shared/quiz/choiceKinds';
import { reportError } from '@shared/errors';
import { runWhenIdle } from './idle';

type Index = { entries: QuestionEntry[]; built: number; wanted: number };

let index: Index = { entries: [], built: 0, wanted: 0 };
const builtKinds = new Set<string>();
const queued = new Set<string>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const read = () => index;

function add(kind: ChoiceKind) {
  queued.delete(kind.id);
  if (builtKinds.has(kind.id)) return;
  builtKinds.add(kind.id);
  let found: QuestionEntry[] = [];
  try { found = entriesOf(kind); } catch (error) { reportError(`question search: ${kind.id}`, error); }
  index = { entries: [...index.entries, ...found], built: index.built + 1, wanted: index.wanted };
  listeners.forEach(listener => listener());
}

export function buildQuestionIndex(on: (kind: ChoiceKind) => boolean) {
  const missing = searchedKinds(on).filter(kind => !builtKinds.has(kind.id) && !queued.has(kind.id));
  if (!missing.length) return;
  missing.forEach(kind => queued.add(kind.id));
  index = { ...index, wanted: builtKinds.size + queued.size };
  listeners.forEach(listener => listener());
  runWhenIdle(missing.map(kind => () => add(kind)), 0, 'question search: build');
}

export const useQuestionIndex = () => useSyncExternalStore(subscribe, read, read);
