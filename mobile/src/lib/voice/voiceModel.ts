import { useSyncExternalStore } from 'react';
import { NativeModules, Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import { LETTER_MODEL, VOICE_MODEL, type ModelFile } from '@shared/quran/voice/model';
import { bestPath } from '@shared/quran/voice/ctc';
import { fbank, FBANK_BINS } from '@shared/quran/voice/fbank';
import { MEL_BINS } from '@shared/quran/voice/logMel';
import type { Confirm, Listen } from '@shared/quran/voice/follower';
import { reportError } from '@shared/errors';

export type VoiceModelState = 'unavailable' | 'missing' | 'downloading' | 'ready' | 'undownloaded' | 'unopened';

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const folder = () => new Directory(Paths.document, 'voice');
const fileOf = ({ file }: ModelFile) => new File(folder(), file);
const runsHere = Platform.OS !== 'web' && !!NativeModules.Onnxruntime;

let state: VoiceModelState = !runsHere ? 'unavailable' : fileOf(VOICE_MODEL).exists ? 'ready' : 'missing';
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

async function download(model: ModelFile, onBytes?: (bytes: number) => void) {
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const part = new File(dir, `${model.file}.part`);
  try {
    await File.downloadFileAsync(model.url, part, { idempotent: true, onProgress: ({ bytesWritten }) => onBytes?.(bytesWritten) });
    if (part.size !== model.bytes || part.md5 !== model.md5) throw new Error('voice model: not the expected file');
    part.moveSync(fileOf(model), { overwrite: true });
  } catch (error) {
    if (part.exists) part.delete();
    throw error;
  }
}

async function open(): Promise<Listen> {
  const { InferenceSession, Tensor } = await import('onnxruntime-react-native');
  const session = await InferenceSession.create(fileOf(VOICE_MODEL).uri);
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
      if (!fileOf(VOICE_MODEL).exists) {
        downloaded(0);
        set('downloading');
        await download(VOICE_MODEL, downloaded);
      }
      const listen = await open();
      set('ready');
      return listen;
    } catch (error) {
      reportError('voice: load model', error);
      loading = null;
      set(fileOf(VOICE_MODEL).exists ? 'unopened' : 'undownloaded');
      return null;
    }
  })();
  return loading;
}

let letters: Confirm | null = null;
let preparing: Promise<void> | null = null;

async function openLetters(): Promise<Confirm> {
  const { InferenceSession, Tensor } = await import('onnxruntime-react-native');
  const session = await InferenceSession.create(fileOf(LETTER_MODEL).uri);
  return async samples => {
    const { features, frames } = fbank(samples);
    const out = await session.run({ x: new Tensor('float32', features, [1, frames, FBANK_BINS]), x_lens: new Tensor('int64', BigInt64Array.from([BigInt(frames)]), [1]) });
    const logprobs = out[session.outputNames[0]];
    return bestPath(logprobs.data as Float32Array, Number(logprobs.dims[1]), LETTER_MODEL.symbols).text;
  };
}

export function prepareSecondModel(): Promise<void> {
  preparing ??= (async () => {
    try {
      if (!fileOf(LETTER_MODEL).exists) await download(LETTER_MODEL);
      letters = await openLetters();
    } catch (error) {
      reportError('voice: load second model', error);
      preparing = null;
    }
  })();
  return preparing;
}

export const confirmLetters: Confirm = async samples => {
  try {
    return await letters?.(samples) ?? '';
  } catch (error) {
    reportError('voice: second model', error);
    letters = null;
    preparing = null;
    return '';
  }
};
