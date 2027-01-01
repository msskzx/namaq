import { beforeEach, expect, it, vi } from 'vitest';
import { allowRecording, endRecording, openMicrophone } from './microphone';

const phone = vi.hoisted(() => ({ streaming: false, released: false, recording: false, waiting: [] as (() => void)[] }));
vi.mock('@shared/errors', () => ({ reportError: vi.fn() }));
vi.mock('expo-audio', () => {
  const later = (run: () => void) => new Promise<void>(done => phone.waiting.push(() => { run(); done(); }));
  class AudioStream {
    addListener() { return { remove() {} }; }
    start() { return later(() => { phone.streaming = true; }); }
    stop() {
      if (phone.released) throw new Error('released');
      phone.streaming = false;
    }
    release() { phone.released = true; }
  }
  return {
    AudioModule: { AudioStream },
    setAudioModeAsync: ({ allowsRecording }: { allowsRecording: boolean }) => later(() => { phone.recording = allowsRecording; }),
  };
});

const settle = async () => {
  while (phone.waiting.length) {
    phone.waiting.shift()!();
    await new Promise(done => setTimeout(done));
  }
};

beforeEach(() => { Object.assign(phone, { streaming: false, released: false, recording: false, waiting: [] }); });

it('closes the microphone when it is stopped before the phone has opened it', async () => {
  const microphone = openMicrophone(() => {});
  void microphone.start();
  microphone.stop();
  expect(phone.released).toBe(false);
  await settle();
  expect(phone).toMatchObject({ streaming: false, released: true });
});

it('ends recording when it is stopped before the phone has allowed it, unless a newer start wants it', async () => {
  void allowRecording();
  endRecording();
  await settle();
  expect(phone.recording).toBe(false);

  void allowRecording();
  endRecording();
  void allowRecording();
  await settle();
  expect(phone.recording).toBe(true);
  endRecording();
  await settle();
  expect(phone.recording).toBe(false);
});
