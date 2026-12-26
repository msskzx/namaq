import { useState } from 'react';
import * as Speech from 'expo-speech';
import { useIsFocused } from 'expo-router';
import { reportError } from '@shared/errors';
import { stopListening, setAppAudioMode } from '../listen';
import { useAppActive } from './useAppActive';
import { useLater } from './useLater';
import { useOnChange } from './useOnChange';
import { useOnLeave } from './useOnLeave';
import { useWhileOpen } from './useWhileOpen';

const LOOK = { language: 'ar-SA', rate: 0.8 };
const LONGEST = { start: 2000, letter: 130 };

const hush = () => { Promise.resolve(Speech.stop()).catch(error => reportError('voice: stop', error)); };

type Phrase = { text: string; then?: () => void; rest: number };

function pending() {
  let phrase: Phrase | null = null;
  return { get: () => phrase, set: (next: Phrase | null) => { phrase = next; } };
}

export function useVoice() {
  const later = useLater();
  const [now] = useState(pending);
  const focused = useIsFocused();
  const active = useAppActive();
  const heard = focused && active;
  const speak = (phrase: Phrase) => {
    let over = false;
    const finish = () => {
      if (over || now.get() !== phrase) return;
      over = true;
      later.after(phrase.rest, () => { now.set(null); phrase.then?.(); });
    };
    now.set(phrase);
    hush();
    if (!heard) return;
    later.after(LONGEST.start + LONGEST.letter * phrase.text.length, finish);
    try {
      Speech.speak(phrase.text, { ...LOOK, onDone: finish, onError: error => reportError('voice: speak', error) });
    } catch (error) {
      reportError('voice: speak', error);
    }
  };
  useWhileOpen(() => { stopListening(); setAppAudioMode(); });
  useOnChange([heard], () => {
    const waiting = now.get();
    if (heard && waiting) speak({ ...waiting });
    if (heard) return;
    later.cancel();
    hush();
  });
  useOnLeave(hush);
  return (text: string, then?: () => void, rest = 0) => speak({ text, then, rest });
}
