import { useState } from 'react';
import * as Speech from 'expo-speech';
import { useIsFocused } from 'expo-router';
import { reportError } from '@shared/errors';
import { clipsText, type ClipId } from '@shared/play/clips';
import { RECORDED } from '@/components/play/recorded';
import { playClips } from '../playClips';
import { stopListening, setAppAudioMode } from '../listen';
import { useAppActive } from './useAppActive';
import { useLater } from './useLater';
import { useOnChange } from './useOnChange';
import { useOnLeave } from './useOnLeave';
import { useWhileOpen } from './useWhileOpen';

const LOOK = { language: 'ar-SA', rate: 0.8 };
const LONGEST = { start: 2000, letter: 130, clip: 8000 };

type Phrase = { clips: readonly ClipId[]; then?: () => void; rest: number };

function speech(text: string, done: () => void) {
  Speech.speak(text, { ...LOOK, onDone: done, onError: error => reportError('voice: speak', error) });
  return () => { Promise.resolve(Speech.stop()).catch(error => reportError('voice: stop', error)); };
}

const longest = ({ clips }: Phrase) => RECORDED ? LONGEST.clip * clips.length : LONGEST.start + LONGEST.letter * clipsText(clips).length;
const sayAloud = ({ clips }: Phrase, done: () => void) => RECORDED ? playClips(clips.map(clip => RECORDED![clip]), done) : speech(clipsText(clips), done);

function pending() {
  let phrase: Phrase | null = null;
  let stop = () => {};
  return {
    get: () => phrase,
    set: (next: Phrase | null) => { phrase = next; },
    sounding: (next: () => void) => { stop = next; },
    hush: () => { stop(); stop = () => {}; },
  };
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
    now.hush();
    if (!heard) return;
    later.after(longest(phrase), finish);
    try {
      now.sounding(sayAloud(phrase, finish));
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
    now.hush();
  });
  useOnLeave(now.hush);
  return (clips: readonly ClipId[], then?: () => void, rest = 0) => speak({ clips, then, rest });
}
