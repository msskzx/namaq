import { useSyncExternalStore } from 'react';
import type { SoloRun } from './quiz';
import { isBoolean, readJson, writeJson } from './storage';

const ASK = 'quiz-party-ask-on-leave';

let party: string | null = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export function keepParty(code: string | null) {
  if (party === code) return;
  party = code;
  listeners.forEach(listener => listener());
}

export const useOpenParty = () => useSyncExternalStore(subscribe, () => party);

export const asksOnLeave = () => readJson(ASK, isBoolean) ?? true;
export const stopAskingOnLeave = () => writeJson(ASK, false);

const SOLO_PAGES = ['/quiz/play', '/quiz/solo'];

export function quizToReturn(pathname: string, run: SoloRun | null, party: string | null) {
  if (party) {
    const room = `/quiz/party/${party}` as const;
    return pathname === room ? null : room;
  }
  return run && !run.submitted && run.questions.length > 0 && !SOLO_PAGES.includes(pathname) ? '/quiz/play' as const : null;
}
