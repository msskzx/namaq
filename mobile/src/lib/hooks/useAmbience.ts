import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { reportError } from '@shared/errors';
import { onReciting, reciting, setAmbientAudioMode } from '../listen';
import { useLatest } from './useLatest';

const TICK = 50;
const FADE_IN = 1500;
const FADE_OUT = 600;

export function useAmbience(source: number, level: SharedValue<number>, { on, hushed, loudest }: { on: boolean; hushed: boolean; loudest: number }) {
  const heard = useRef(0);
  const hear = useLatest((next: number) => { heard.current = next; });
  const onHear = (next: number) => hear.current(next);
  useAnimatedReaction(() => Math.round(level.get() * 20) / 20, (now, before) => {
    if (now !== before) scheduleOnRN(onHear, now);
  });
  const focused = useIsFocused();
  const wanted = useLatest(on && !hushed ? loudest : 0);
  useEffect(() => {
    if (!focused) return;
    let player: AudioPlayer | null = null;
    try {
      player = createAudioPlayer(source, { keepAudioSessionActive: true });
      player.loop = true;
      player.volume = 0;
    } catch (error) {
      reportError('ambience: load', error);
      return;
    }
    let volume = 0;
    let active = AppState.currentState === 'active';
    const hush = () => { volume = 0; if (player) { player.volume = 0; player.pause(); } };
    const state = AppState.addEventListener('change', next => { active = next === 'active'; if (!active) hush(); });
    const unhear = onReciting(hush);
    const timer = setInterval(() => {
      if (!player || !active) return;
      const target = reciting() ? 0 : wanted.current * heard.current;
      const step = TICK / (target > volume ? FADE_IN : FADE_OUT) * Math.max(loudest, 0.01);
      volume = target > volume ? Math.min(target, volume + step) : Math.max(target, volume - step);
      player.volume = volume;
      if (volume > 0 && !player.playing) { setAmbientAudioMode(); player.play(); }
      if (volume === 0 && player.playing) player.pause();
    }, TICK);
    return () => { clearInterval(timer); state.remove(); unhear(); hush(); player?.remove(); player = null; };
  }, [source, loudest, wanted, focused]);
}
