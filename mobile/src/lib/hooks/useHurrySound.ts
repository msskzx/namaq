import { useEffect } from 'react';
import { AppState } from 'react-native';
import { setAmbientAudioMode } from '../listen';
import { HURRY, hurryPlayer } from '../quizSounds';

export function useHurrySound(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const player = hurryPlayer();
    if (!player) return;
    let volume = 0;
    let wanted = AppState.currentState === 'active' ? HURRY.loudest : 0;
    const state = AppState.addEventListener('change', next => { wanted = next === 'active' ? HURRY.loudest : 0; });
    setAmbientAudioMode();
    player.volume = 0;
    player.play();
    const timer = setInterval(() => {
      const step = HURRY.tick / (wanted > volume ? HURRY.fadeIn : HURRY.fadeOut) * HURRY.loudest;
      volume = wanted > volume ? Math.min(wanted, volume + step) : Math.max(wanted, volume - step);
      player.volume = volume;
      if (volume === 0 && player.playing) player.pause();
      if (volume > 0 && !player.playing) player.play();
    }, HURRY.tick);
    return () => {
      state.remove();
      clearInterval(timer);
      let fading = volume;
      const out = setInterval(() => {
        fading = Math.max(0, fading - HURRY.tick / HURRY.fadeOut * HURRY.loudest);
        player.volume = fading;
        if (fading === 0) { player.pause(); clearInterval(out); }
      }, HURRY.tick);
    };
  }, [on]);
}
