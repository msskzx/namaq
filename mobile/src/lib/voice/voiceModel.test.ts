import { expect, it, vi } from 'vitest';
import { LETTER_MODEL, VOICE_MODEL } from '@shared/quran/voice/model';

const { disk, create, net } = vi.hoisted(() => ({ disk: new Set<string>(), create: vi.fn(), net: { down: '' } }));
vi.mock('react-native', () => ({ Platform: { OS: 'ios' }, NativeModules: { Onnxruntime: {} } }));
vi.mock('onnxruntime-react-native', () => ({ InferenceSession: { create }, Tensor: class {} }));
vi.mock('@shared/errors', () => ({ reportError: vi.fn() }));
vi.mock('expo-file-system', () => {
  class Directory { exists = true; }
  class File {
    constructor(_: Directory, public uri: string) {}
    get exists() { return disk.has(this.uri); }
    get model() { return this.uri.startsWith(LETTER_MODEL.file) ? LETTER_MODEL : VOICE_MODEL; }
    get size() { return this.model.bytes; }
    get md5() { return this.model.md5; }
    delete() { disk.delete(this.uri); }
    moveSync(to: File) { disk.delete(this.uri); disk.add(to.uri); this.uri = to.uri; }
    static async downloadFileAsync(url: string, to: File) {
      if (url === net.down) throw new Error('offline');
      disk.add(to.uri);
    }
  }
  return { Directory, File, Paths: { document: '' } };
});

const SOUND = new Float32Array(16_000);
const letter = LETTER_MODEL.symbols.indexOf('ب') + 1;
create.mockImplementation(async (uri: string) => {
  if (!disk.has(uri)) throw new Error('no such file');
  const data = Float32Array.from({ length: LETTER_MODEL.symbols.length + 1 }, (_, at) => (at === letter ? 0 : -1));
  return { outputNames: ['logprobs'], run: async () => ({ logprobs: { data, dims: [1, 1, data.length] } }) };
});

it('keeps the downloaded model on iPhone, where a moved file follows its new place', async () => {
  const { loadVoiceModel } = await import('./voiceModel');
  expect(await loadVoiceModel()).not.toBeNull();
});

it('listens without the second model while it cannot be downloaded, and uses it once it can', async () => {
  const { confirmLetters, loadVoiceModel, prepareSecondModel } = await import('./voiceModel');
  net.down = LETTER_MODEL.url;
  await prepareSecondModel();
  expect(await loadVoiceModel()).not.toBeNull();
  expect(await confirmLetters(SOUND)).toBe('');
  net.down = '';
  await prepareSecondModel();
  expect(await confirmLetters(SOUND)).toBe('ب');
});
