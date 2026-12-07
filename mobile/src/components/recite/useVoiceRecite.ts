import { useRef, useState } from 'react';
import { requestRecordingPermissionsAsync, setAudioModeAsync, useAudioStream, type AudioStreamBuffer } from 'expo-audio';
import { markForgotten, readDueMarks, rememberAyah, wordMarkKey } from '@shared/ayahMarks';
import { createFollower, type WordEvent } from '@shared/quran/voice/follower';
import { createResampler } from '@shared/quran/voice/resample';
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

const plan = (model: PageModel, position: RecitePosition): Plan => {
  const steps = spokenSteps(model, position, ayahMushafWords('1:1'));
  return { steps, words: steps.flatMap((step, at) => step.words.map(() => at)) };
};

export function useVoiceRecite({ model, position, setPosition, onPastEnd }: {
  model: PageModel | null; position: RecitePosition | null; setPosition: (position: RecitePosition) => void; onPastEnd: () => void;
}) {
  const state = useVoiceModel();
  const [on, setOn] = useState(false);
  const [denied, setDenied] = useState(false);
  const follower = useRef<Follower | null>(null);
  const current = useRef<{ plan: Plan; decided: number; slips: Set<string>; position: RecitePosition } | null>(null);
  const resample = useRef<((samples: Float32Array) => Float32Array) | null>(null);
  const busy = useRef(false);
  const latest = useLatest({ model, position, setPosition, onPastEnd });

  const restart = (fresh: boolean) => {
    const { model, position } = latest.current;
    if (!follower.current || !model || !position) return;
    const next = plan(model, position);
    current.current = { plan: next, decided: 0, slips: current.current?.slips ?? new Set(), position };
    follower.current.follow(next.steps.flatMap(step => step.words), { fresh });
    if (next.steps.length && !next.steps[0].words.length) advance([]);
  };

  const advance = (events: WordEvent[]) => {
    const { model, setPosition, onPastEnd } = latest.current;
    const now = current.current;
    if (!model || !now) return;
    const { steps, words } = now.plan;
    for (const event of events) {
      const step = steps[words[event.word]];
      if (event.heard !== 'right' && step.place !== null) {
        markForgotten(wordMarkKey(step.key, step.place));
        now.slips.add(step.key);
      }
    }
    now.decided += events.length;
    let position = now.position;
    let done = 0;
    const reached = now.decided === words.length ? steps.length : words[now.decided] ?? steps.length;
    for (let at = 0; at < reached; at++) {
      const next = reciteView(model, position).nextWord();
      if (!next) break;
      if (next.shown !== position.shown && next.shown && !now.slips.has(next.shown) && readDueMarks()[next.shown]) rememberAyah(next.shown);
      position = next;
      done++;
    }
    if (!done) return;
    now.position = position;
    setPosition(position);
    if (!reciteView(model, position).upcoming) onPastEnd();
  };

  const listenOn = async () => {
    const run = follower.current;
    if (!run || busy.current) return;
    busy.current = true;
    try {
      const planned = current.current;
      const events = await run.step();
      if (events.length && current.current === planned) advance(events);
    } catch (error) {
      reportError('voice: follow', error);
    } finally {
      busy.current = false;
    }
  };

  const onBuffer = (buffer: AudioStreamBuffer) => {
    if (!follower.current) return;
    resample.current ??= createResampler(buffer.sampleRate, buffer.channels);
    follower.current.hear(resample.current(new Float32Array(buffer.data)));
    void listenOn();
  };
  const { stream } = useAudioStream({ sampleRate: 16_000, channels: 1, encoding: 'float32', onBuffer });

  const stop = () => {
    if (!on) return;
    setOn(false);
    follower.current = null;
    current.current = null;
    resample.current = null;
    try { stream.stop(); } catch (error) { reportError('voice: stop stream', error); }
    setAudioModeAsync({ allowsRecording: false }).catch(error => reportError('voice: audio mode', error));
  };

  const start = async () => {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) { setDenied(true); return; }
    setDenied(false);
    const listen = await loadVoiceModel();
    if (!listen || !latest.current.position) return;
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    follower.current = createFollower({ listen, symbols: VOICE_MODEL.symbols });
    current.current = null;
    restart(true);
    await stream.start();
    setOn(true);
  };

  useOnChange([position, model], () => {
    if (!on) return;
    if (!position) { stop(); return; }
    if (current.current?.position !== position) restart(true);
    else if (current.current) restart(false);
  });
  useOnLeave(stop);

  return {
    available: state !== 'unavailable',
    on,
    state,
    denied,
    toggle: () => { if (on) stop(); else start().catch(error => { reportError('voice: start', error); stop(); }); },
  };
}

export type VoiceRecite = ReturnType<typeof useVoiceRecite>;
