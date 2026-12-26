import { useState } from 'react';
import * as Speech from 'expo-speech';
import { useIsFocused } from 'expo-router';
import { reportError } from '@shared/errors';
import { stopListening, setAppAudioMode } from '../listen';
import { useAppActive } from './useAppActive';
import { useLater } from './useLater';
import { useOnLeave } from './useOnLeave';
import { useWhileOpen } from './useWhileOpen';

const LOOK = { language: 'ar-SA', rate: 0.8 };
const LONGEST = { start: 2000, letter: 130 };

const hush = () => { Promise.resolve(Speech.stop()).catch(error => reportError('voice: stop', error)); };

function turns() {
  let now = 0;
  return { next: () => ++now, open: (turn: number) => turn === now };
}

export function useVoice() {
  const later = useLater();
  const [turn] = useState(turns);
  const focused = useIsFocused();
  const active = useAppActive();
  const heard = focused && active;
  useWhileOpen(() => { stopListening(); setAppAudioMode(); });
  useWhileOpen(() => { if (!heard) hush(); }, [heard]);
  useOnLeave(hush);
  return (text: string, then?: () => void, rest = 0) => {
    const mine = turn.next();
    const over = () => {
      if (!turn.open(mine)) return;
      turn.next();
      if (then) later.after(rest, then);
    };
    later.after(LONGEST.start + LONGEST.letter * text.length, over);
    hush();
    try {
      Speech.speak(text, { ...LOOK, onDone: over, onError: error => reportError('voice: speak', error) });
    } catch (error) {
      reportError('voice: speak', error);
    }
  };
}
