import { expect, it, vi } from 'vitest';
import { VOICE_MODEL } from '@shared/quran/voice/model';

const { disk, create } = vi.hoisted(() => ({ disk: new Set<string>(), create: vi.fn() }));
vi.mock('react-native', () => ({ Platform: { OS: 'ios' }, NativeModules: { Onnxruntime: {} } }));
vi.mock('onnxruntime-react-native', () => ({ InferenceSession: { create }, Tensor: class {} }));
vi.mock('expo-file-system', () => {
  class Directory { exists = true; }
  class File {
    constructor(_: Directory, public uri: string) {}
    get exists() { return disk.has(this.uri); }
    size = VOICE_MODEL.bytes;
    md5 = VOICE_MODEL.md5;
    delete() { disk.delete(this.uri); }
    moveSync(to: File) { disk.delete(this.uri); disk.add(to.uri); this.uri = to.uri; }
    static async downloadFileAsync(_: string, to: File) { disk.add(to.uri); }
  }
  return { Directory, File, Paths: { document: '' } };
});

it('keeps the downloaded model on iPhone, where a moved file follows its new place', async () => {
  create.mockImplementation(async (uri: string) => {
    if (!disk.has(uri)) throw new Error('no such file');
    return { outputNames: ['logprobs'] };
  });
  const { loadVoiceModel } = await import('./voiceModel');
  expect(await loadVoiceModel()).not.toBeNull();
});
