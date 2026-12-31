import { useSyncExternalStore } from 'react';
import { NativeModules, Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { VOICE_MODEL } from '@shared/quran/voice/model';
import { MEL_BINS } from '@shared/quran/voice/logMel';
import type { Listen } from '@shared/quran/voice/follower';
import { reportError } from '@shared/errors';

export type VoiceModelState = 'unavailable' | 'missing' | 'downloading' | 'ready' | 'undownloaded' | 'unopened';

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const folder = () => new Directory(Paths.document, 'voice');
const modelFile = () => new File(folder(), 'tajweed-v2-int8.onnx');
const runsHere = Platform.OS !== 'web' && !!NativeModules.Onnxruntime;

let state: VoiceModelState = !runsHere ? 'unavailable' : modelFile().exists ? 'ready' : 'missing';
let loading: Promise<Listen | null> | null = null;
const set = (next: VoiceModelState) => { state = next; listeners.forEach(listener => listener()); };

export const voiceModelState = () => state;
export const useVoiceModel = () => useSyncExternalStore(subscribe, () => state);

let percent = 0;
export const useVoiceDownload = () => useSyncExternalStore(subscribe, () => percent);
const downloaded = (bytes: number) => {
  const next = Math.min(100, Math.floor(100 * bytes / VOICE_MODEL.bytes));
  if (next === percent) return;
  percent = next;
  listeners.forEach(listener => listener());
};

async function download() {
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const part = new File(dir, 'model.part');
  try {
    await File.downloadFileAsync(VOICE_MODEL.url, part, { idempotent: true, onProgress: ({ bytesWritten }) => downloaded(bytesWritten) });
    if (part.size !== VOICE_MODEL.bytes || part.md5 !== VOICE_MODEL.md5) throw new Error('voice model: not the expected file');
    part.moveSync(modelFile(), { overwrite: true });
  } catch (error) {
    if (part.exists) part.delete();
    throw error;
  }
}

async function open(): Promise<Listen> {
  const { InferenceSession, Tensor } = await import('onnxruntime-react-native');
  const session = await InferenceSession.create(modelFile().uri);
  const riwaya = new Tensor('int64', BigInt64Array.from([BigInt(VOICE_MODEL.hafs)]), [1]);
  return async (mel, frames) => {
    const out = await session.run({ mel: new Tensor('float32', mel, [1, MEL_BINS, frames]), riwaya });
    const logprobs = out[session.outputNames[0]];
    return { logprobs: logprobs.data as Float32Array, frames: Number(logprobs.dims[1]) };
  };
}

export function loadVoiceModel(): Promise<Listen | null> {
  if (state === 'unavailable') return Promise.resolve(null);
  loading ??= (async () => {
    try {
      if (!modelFile().exists) {
        downloaded(0);
        set('downloading');
        await download();
      }
      const listen = await open();
      set('ready');
      return listen;
    } catch (error) {
      reportError('voice: load model', error);
      loading = null;
      set(modelFile().exists ? 'unopened' : 'undownloaded');
      return null;
    }
  })();
  return loading;
}
