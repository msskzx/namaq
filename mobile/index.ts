import '@expo/metro-runtime';
import { registerRootComponent } from 'expo';
import { NativeModules } from 'react-native';
import { AudioModule, requestRecordingPermissionsAsync, setAudioModeAsync } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { loadVoiceModel } from './src/lib/voice/voiceModel';
import { recentErrors } from '@shared/errors';
import { createFollower } from '@shared/quran/voice/follower';
import { MelStream } from '@shared/quran/voice/logMel';
import { VOICE_MODEL } from '@shared/quran/voice/model';
import words from './probe.words.json';

const lines: string[] = [];
const say = (line: string) => {
  lines.push(`${Date.now()} ${line}`);
  new File(Paths.document, 'probe.txt').write(lines.join('\n'));
};
async function probe() {
  say(`module ${!!NativeModules.Onnxruntime} api ${typeof (globalThis as any).OrtApi}`);
  let at = Date.now();
  const listen = await loadVoiceModel();
  say(`model ${!!listen} ${Date.now() - at}ms errors ${JSON.stringify(recentErrors())}`);
  const model = new File(Paths.document, 'voice', 'tajweed-v2-int8.onnx');
  say(`file ${model.exists} ${model.size}`);
  const { InferenceSession } = await import('onnxruntime-react-native');
  for (const [name, from] of [['path', async () => model.uri], ['bytes', () => model.bytes()]] as const) {
    at = Date.now();
    try { await InferenceSession.create(await from() as string); say(`open ${name} ok ${Date.now() - at}ms`); }
    catch (error: any) { say(`open ${name} failed ${error?.message ?? error}`); }
  }
  const wav = await new File(Paths.document, 'say.wav').bytes();
  let head = 12;
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  while (view.getUint32(head, false) !== 0x64617461) head += 8 + view.getUint32(head + 4, true);
  const sound = new Float32Array(wav.slice(head + 8).buffer);
  say(`sound ${sound.length / 16000}s offset ${wav.byteOffset}`);
  at = Date.now();
  const mels = new MelStream();
  for (let i = 0; i < sound.length; i += 1600) mels.push(sound.subarray(i, i + 1600));
  say(`mel ${Date.now() - at}ms`);
  if (listen) {
    const follower = createFollower({ listen, symbols: VOICE_MODEL.symbols, basmala: [] });
    follower.follow(words, { fresh: true });
    at = Date.now();
    for (let i = 0; i < sound.length; i += 1600) {
      follower.hear(sound.subarray(i, i + 1600));
      const from = Date.now();
      const events = await follower.step();
      const took = Date.now() - from;
      if (events.length || i % 16000 === 0) say(`${(i / 16000).toFixed(1)}s step ${took}ms ${JSON.stringify(events)}`);
    }
    say(`followed in ${Date.now() - at}ms`);
  }
  const permission = await requestRecordingPermissionsAsync();
  say(`mic ${JSON.stringify(permission)}`);
  await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
  say('mode set');
  const stream = new AudioModule.AudioStream({ sampleRate: 16000, channels: 1, encoding: 'float32' });
  let got = 0;
  stream.addListener('audioStreamBuffer', buffer => { if (got++ < 3) say(`buffer ${buffer.sampleRate} ${buffer.channels} ${new Float32Array(buffer.data).length}`); });
  say('starting');
  await stream.start();
  say('started');
  setTimeout(() => { say(`buffers in 5s ${got}`); stream.stop(); say('stopped'); say('END'); }, 5000);
}
registerRootComponent(() => null);
probe().catch(error => { say(`FAILED ${error?.message ?? error} ${error?.stack ?? ''}`); say('END'); });
