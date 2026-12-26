import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { reportError } from '@shared/errors';

export function playClips(sources: readonly number[], done: () => void) {
  let player: AudioPlayer | null = null;
  let now = -1;
  const letGo = () => { player?.remove(); player = null; };
  const start = (at: number) => {
    letGo();
    now = at;
    if (at === sources.length) { done(); return; }
    try {
      player = createAudioPlayer(sources[at], { keepAudioSessionActive: true });
      player.addListener('playbackStatusUpdate', status => { if (status.didJustFinish && now === at) start(at + 1); });
      player.play();
    } catch (error) {
      reportError('clips: play', error);
    }
  };
  start(0);
  return () => { now = -1; letGo(); };
}
