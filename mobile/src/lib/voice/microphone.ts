import { AudioModule, setAudioModeAsync, type AudioStreamBuffer } from 'expo-audio';
import { SAMPLE_RATE } from '@shared/quran/voice/logMel';
import { reportError } from '@shared/errors';

let wanted = false;
let recording = false;

type Owner = { readonly current: () => void };
let owner: Owner | null = null;

export function takeMicrophone(next: Owner) {
  if (owner !== next) owner?.current();
  owner = next;
}

export async function allowRecording() {
  wanted = true;
  await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
  recording = true;
  if (!wanted) disallowRecording();
}

export function endRecording(by: Owner) {
  if (owner !== by) return;
  owner = null;
  disallowRecording();
}

function disallowRecording() {
  wanted = false;
  if (!recording) return;
  recording = false;
  setAudioModeAsync({ allowsRecording: false }).catch(error => reportError('voice: audio mode', error));
}

export function openMicrophone(onBuffer: (buffer: AudioStreamBuffer) => void) {
  const stream = new AudioModule.AudioStream({ sampleRate: SAMPLE_RATE, channels: 1, encoding: 'float32' });
  const listening = stream.addListener('audioStreamBuffer', onBuffer);
  let pending: Promise<void> | null = null;
  const halt = () => { try { stream.stop(); } catch (error) { reportError('voice: stop stream', error); } };
  return {
    start: async () => {
      pending = stream.start();
      try { await pending; } finally { pending = null; }
    },
    stop: () => {
      listening.remove();
      halt();
      if (!pending) { stream.release(); return; }
      const settled = () => { halt(); stream.release(); };
      pending.then(settled, settled);
    },
  };
}
