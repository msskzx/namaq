import { useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { AudioModule, requestRecordingPermissionsAsync, setAudioModeAsync, type AudioStreamBuffer } from 'expo-audio';
import { markAyah, markForgotten, readAyahMarks, rememberAyah, wordMarkKey } from '@shared/ayahMarks';
import { createFollower, type WordEvent } from '@shared/quran/voice/follower';
import { loudness } from '@shared/quran/voice/loudness';
import { createResampler } from '@shared/quran/voice/resample';
import { soundBook, type Place, type SoundBook } from '@shared/quran/voice/place';
import { noted, NOTHING_NOTED, type Tally } from '@shared/quran/voice/tally';
import { SAMPLE_RATE } from '@shared/quran/voice/logMel';
import { VOICE_MODEL } from '@shared/quran/voice/model';
import { reciteView, spokenSteps, type PageModel, type SpokenStep } from '@shared/quran/recitePage';
import type { RecitePosition } from '@shared/quran/recite';
import { reportError } from '@shared/errors';
import { ayahWordsOf, wordsOnly } from '@shared/quran/quranText/ayahWords';
import { printedPages } from '@shared/quran/quranData';
import { ayahMushafWords } from '@/lib/mushaf';
import { useLatest } from '@/lib/hooks/useLatest';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { WAVES_KEPT } from '@/ui/VoiceWaves';
import { loadVoiceModel, voiceModelState, useVoiceDownload, useVoiceModel } from '@/lib/voice/voiceModel';

type Follower = ReturnType<typeof createFollower>;
type Plan = { steps: SpokenStep[]; words: number[] };
type Session = { follower: Follower; stop: () => void };
export type VoiceProblem = 'denied' | 'undownloaded' | 'unheard';
type Current = { model: PageModel; plan: Plan; decided: number; passed: number; position: RecitePosition };

const plan = (model: PageModel, position: RecitePosition): Plan => {
  const steps = spokenSteps(model, position, ayahMushafWords('1:1'));
  return { steps, words: steps.flatMap((step, at) => step.words.map(() => at)) };
};

let book: SoundBook | null = null;
const quranBook = () => (book ??= soundBook(Object.entries(ayahWordsOf(printedPages())).map(([key, words]) => ({ key, words: wordsOnly(words) }))));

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

export function useVoiceRecite({ model, position, setPosition, onPastEnd, onPlace }: {
  model: PageModel | null; position: RecitePosition | null; setPosition: (position: RecitePosition) => void; onPastEnd: () => void; onPlace: (place: Place) => void;
}) {
  const state = useVoiceModel();
  const [on, setOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState<VoiceProblem | null>(null);
  const downloaded = useVoiceDownload();
  const session = useRef<Session | null>(null);
  const current = useRef<Current | null>(null);
  const [tally, setTally] = useState<Tally>(NOTHING_NOTED);
  const latestTally = useRef<Tally>(NOTHING_NOTED);
  const was = useRef({ model, reciting: !!position });
  const past = useRef<SpokenStep[]>([]);
  const attempt = useRef(0);
  const busy = useRef(false);
  const placed = useRef(false);
  const heard = useSharedValue<number[]>([]);
  const latestHeard = useRef<number[]>([]);
  const latest = useLatest({ model, position, setPosition, onPastEnd, onPlace });

  const note = (next: Tally) => {
    latestTally.current = next;
    setTally(next);
  };

  const advance = (events: WordEvent[]) => {
    const { model, setPosition, onPastEnd } = latest.current;
    const now = current.current;
    if (!model || !now) return;
    const { steps, words } = now.plan;
    let said = latestTally.current;
    for (const event of events) {
      const step = event.word < 0 ? past.current.at(event.word) : steps[words[event.word]];
      if (!step) continue;
      if (event.word >= 0) { past.current.push(step); now.decided++; }
      if (step.place === null) continue;
      const key = wordMarkKey(step.key, step.place);
      said = noted(said, key, event.heard);
      if (said.forgotten.has(key)) markForgotten(key);
      if (event.heard === 'right' && readAyahMarks()[key]) rememberAyah(key);
    }
    if (events.length) note(said);
    const reached = now.decided >= words.length ? steps.length : words[now.decided];
    let position = now.position;
    for (; now.passed < reached; now.passed++) {
      const next = reciteView(model, position).nextWord();
      if (!next) break;
      if (next.shown && next.shown !== position.shown && ![...said.wrong, ...said.forgotten].some(key => markAyah(key) === next.shown) && readAyahMarks()[next.shown]) rememberAyah(next.shown);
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
    const found = placed.current;
    placed.current = false;
    const untouched = !position.shown && !position.words;
    const waits = found || (current.current?.model === model && untouched);
    const seeks = !found && (waits || !current.current) && untouched && position.start === model.order[0]
      ? { book: quranBook(), here: position.start, found: (place: Place) => { placed.current = true; latest.current.onPlace(place); } } : null;
    current.current = { model, plan: next, decided: 0, passed: 0, position };
    session.current.follower.follow(next.steps.flatMap(step => step.words), { fresh: fresh && !found, waits, seeks });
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
      if (session.current?.follower === follower) fail('unheard');
    } finally {
      busy.current = false;
    }
  };

  const stop = () => {
    attempt.current++;
    setStarting(false);
    setOn(false);
    current.current = null;
    latestHeard.current = [];
    heard.set([]);
    if (!session.current) return;
    session.current.stop();
    session.current = null;
    setAudioModeAsync({ allowsRecording: false }).catch(error => reportError('voice: audio mode', error));
  };

  const fail = (why: VoiceProblem) => { stop(); setProblem(why); };

  const start = async () => {
    const mine = ++attempt.current;
    const live = () => attempt.current === mine;
    setStarting(true);
    setProblem(null);
    const permission = await requestRecordingPermissionsAsync();
    if (!live()) return;
    if (!permission.granted) { fail('denied'); return; }
    const listen = await loadVoiceModel();
    if (!live()) return;
    if (!listen) { fail(voiceModelState() === 'undownloaded' ? 'undownloaded' : 'unheard'); return; }
    if (!latest.current.position) { setStarting(false); return; }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    if (!live()) return;
    const follower = createFollower({ listen, symbols: VOICE_MODEL.symbols, basmala: ayahMushafWords('1:1') });
    let resample: ((samples: Float32Array) => Float32Array) | null = null;
    const microphone = openMicrophone(buffer => {
      resample ??= createResampler(buffer.sampleRate, buffer.channels);
      const sound = resample(new Float32Array(buffer.data));
      follower.hear(sound);
      latestHeard.current = [loudness(sound), ...latestHeard.current].slice(0, WAVES_KEPT);
      heard.set(latestHeard.current);
      void listenOn();
    });
    session.current = { follower, stop: microphone.stop };
    note(NOTHING_NOTED);
    past.current = [];
    restart(true);
    await microphone.start();
    if (!live()) return;
    setOn(true);
    setStarting(false);
  };

  useOnChange([position, model], () => {
    const { model: before, reciting } = was.current;
    was.current = { model, reciting: !!position };
    if (position ? !reciting : before !== model) note(NOTHING_NOTED);
    if (!position) { stop(); return; }
    if (!session.current) return;
    restart(current.current?.position !== position);
  });
  useOnLeave(stop);

  return {
    available: state !== 'unavailable',
    downloads: state === 'missing' || state === 'undownloaded',
    on,
    starting,
    problem,
    downloading: starting && state === 'downloading' ? downloaded : null,
    heard,
    wrong: tally.wrong,
    toggle: () => {
      if (on || starting) { stop(); return; }
      const begun = start();
      const mine = attempt.current;
      begun.catch(error => { reportError('voice: start', error); if (attempt.current === mine) fail('unheard'); });
    },
  };
}

export type VoiceRecite = ReturnType<typeof useVoiceRecite>;
