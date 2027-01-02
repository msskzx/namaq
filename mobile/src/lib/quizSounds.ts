import { Platform } from 'react-native';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { reportError } from '@shared/errors';
import { reciting, setAmbientAudioMode } from './listen';
import { quizSounds } from './settings';
import { QUIZ_SOUND_FILES } from './quizSoundFiles';

type Sound = keyof typeof QUIZ_SOUND_FILES;

export const HURRY = { loudest: 0.8, fadeIn: 600, fadeOut: 400, tick: 50 };

const players = new Map<Sound, AudioPlayer>();

function playerOf(sound: Sound) {
  const ready = players.get(sound);
  if (ready) return ready;
  const made = createAudioPlayer(QUIZ_SOUND_FILES[sound]);
  players.set(sound, made);
  return made;
}

export function soundsOn() {
  return Platform.OS !== 'web' && quizSounds.get() && !reciting();
}

export function hearAnswer(right: boolean) {
  if (!soundsOn()) return;
  try {
    setAmbientAudioMode();
    const player = playerOf(right ? 'right' : 'wrong');
    player.volume = 1;
    Promise.resolve(player.seekTo(0)).then(() => player.play()).catch(error => reportError('quiz sounds: answer', error));
  } catch (error) {
    reportError('quiz sounds: answer', error);
  }
}

export const hearDone = () => hearAnswer(true);

export function hurryPlayer() {
  if (!soundsOn()) return null;
  try {
    const player = playerOf('hurry');
    player.loop = true;
    return player;
  } catch (error) {
    reportError('quiz sounds: hurry', error);
    return null;
  }
}
