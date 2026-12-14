import { useRef, useState } from 'react';
import { AudioModule, requestRecordingPermissionsAsync, setAudioModeAsync, type AudioStreamBuffer } from 'expo-audio';
import { markForgotten, readAyahMarks, rememberAyah, wordMarkKey } from '@shared/ayahMarks';
import { createFollower, type WordEvent } from '@shared/quran/voice/follower';
import { createResampler } from '@shared/quran/voice/resample';
import { SAMPLE_RATE } from '@shared/quran/voice/logMel';
import { VOICE_MODEL } from '@shared/quran/voice/model';
import { reciteView, spokenSteps, type PageModel, type SpokenStep } from '@shared/quran/recitePage';
import type { RecitePosition } from '@shared/quran/recite';
import { reportError } from '@shared/errors';
import { ayahMushafWords } from '@/lib/mushaf';
import { useLatest } from '@/lib/hooks/useLatest';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { loadVoiceModel, useVoiceModel } from '@/lib/voice/voiceModel';

type Follower = ReturnType<typeof createFollower>;
type Plan = { steps: SpokenStep[]; words: number[] };
type Session = { follower: Follower; stop: () => void };
type Current = { plan: Plan; decided: number; passed: number; position: RecitePosition };

const plan = (model: PageModel, position: RecitePosition): Plan => {
  const steps = spokenSteps(model, position, ayahMushafWords('1:1'));
  return { steps, words: steps.flatMap((step, at) => step.words.map(() => at)) };
};

function openMicrophone(onBuffer: (buffer: AudioStreamBuffer) => void) {
  const stream = new AudioModule.AudioStream({ sampleRate: SAMPLE_RATE, channels: 1, encoding: 'float32' });
  const listening = stream.addListener('audioStreamBuffer', onBuffer);
  return {
    start: () => stream.start(),
    stop: () => {
      listening.remove();
      try { stream.stop(); } catch (error) { reportError('voice: stop stream', error); }
      stream.release();
    },
  };
}

export function useVoiceRecite({ model, position, setPosition, onPastEnd }: {
  model: PageModel | null; position: RecitePosition | null; setPosition: (position: RecitePosition) => void; onPastEnd: () => void;
}) {
  const state = useVoiceModel();
  const [on, setOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [denied, setDenied] = useState(false);
  const session = useRef<Session | null>(null);
  const current = useRef<Current | null>(null);
  const slips = useRef(new Set<string>());
  const attempt = useRef(0);
  const busy = useRef(false);
  const latest = useLatest({ model, position, setPosition, onPastEnd });

  const advance = (events: WordEvent[]) => {
    const { model, setPosition, onPastEnd } = latest.current;
    const now = current.current;
    if (!model || !now) return;
    const { steps, words } = now.plan;
    for (const event of events) {
      const step = steps[words[event.word]];
      if (event.heard === 'right' || step.place === null) continue;
      markForgotten(wordMarkKey(step.key, step.place));
      slips.current.add(step.key);
    }
    now.decided += events.length;
    const reached = now.decided >= words.length ? steps.length : words[now.decided];
    let position = now.position;
    for (; now.passed < reached; now.passed++) {
      const next = reciteView(model, position).nextWord();
      if (!next) break;
      if (next.shown && next.shown !== position.shown && !slips.current.has(next.shown) && readAyahMarks()[next.shown]) rememberAyah(next.shown);
      position = next;
    }
    if (position === now.position) return;
    now.position = position;
    setPosition(position);
    if (!reciteView(model, position).upcoming) onPastEnd();
  };

  const restart = (fresh: boolean) => {
    const { model, position } = latest.current;
    if (!session.current || !model || !position) return;
    const next = plan(model, position);
    current.current = { plan: next, decided: 0, passed: 0, position };
    session.current.follower.follow(next.steps.flatMap(step => step.words), { fresh });
    advance([]);
  };

  const listenOn = async () => {
    const follower = session.current?.follower;
    if (!follower || busy.current) return;
    busy.current = true;
    try {
      const events = await follower.step();
      if (events.length && session.current?.follower === follower) advance(events);
    } catch (error) {
      reportError('voice: follow', error);
    } finally {
      busy.current = false;
    }
  };

  const stop = () => {
    attempt.current++;
    setStarting(false);
    setOn(false);
    current.current = null;
    if (!session.current) return;
    session.current.stop();
    session.current = null;
    setAudioModeAsync({ allowsRecording: false }).catch(error => reportError('voice: audio mode', error));
  };

  const start = async () => {
    const mine = ++attempt.current;
    const live = () => attempt.current === mine;
    setStarting(true);
    const permission = await requestRecordingPermissionsAsync();
    if (!live()) return;
    setDenied(!permission.granted);
    if (!permission.granted) { setStarting(false); return; }
    const listen = await loadVoiceModel();
    if (!live()) return;
    if (!listen || !latest.current.position) { setStarting(false); return; }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    if (!live()) return;
    const follower = createFollower({ listen, symbols: VOICE_MODEL.symbols });
    let resample: ((samples: Float32Array) => Float32Array) | null = null;
    const microphone = openMicrophone(buffer => {
      resample ??= createResampler(buffer.sampleRate, buffer.channels);
      follower.hear(resample(new Float32Array(buffer.data)));
      void listenOn();
    });
    session.current = { follower, stop: microphone.stop };
    slips.current = new Set();
    setOn(true);
    setStarting(false);
    restart(true);
    await microphone.start();
  };

  useOnChange([position, model], () => {
    if (!session.current) return;
    if (!position) { stop(); return; }
    restart(current.current?.position !== position);
  });
  useOnLeave(stop);

  return {
    available: state !== 'unavailable',
    on,
    starting,
    state,
    denied,
    toggle: () => {
      if (on || starting) { stop(); return; }
      start().catch(error => { reportError('voice: start', error); stop(); });
    },
  };
}

export type VoiceRecite = ReturnType<typeof useVoiceRecite>;
