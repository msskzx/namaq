import { useRef, useState } from 'react';
import { useSharedValue } from 'react-native-reanimated';
import { AudioModule, requestRecordingPermissionsAsync, setAudioModeAsync, type AudioStreamBuffer } from 'expo-audio';
import { markAyah, markForgotten, marksOfAyah, readAyahMarks, rememberAyah, restoreMarks, wordMarkKey, type AyahMarks } from '@shared/ayahMarks';
import { createFollower, type WordEvent } from '@shared/quran/voice/follower';
import { createLoudness } from '@shared/quran/voice/loudness';
import { createResampler } from '@shared/quran/voice/resample';
import { soundBook, type SoundBook } from '@shared/quran/voice/place';
import { createRecitation } from '@shared/quran/voice/recitation';
import { afterWord, noted, NOTHING_NOTED, type Silence, type Tally } from '@shared/quran/voice/tally';
import { SAMPLE_RATE } from '@shared/quran/voice/logMel';
import { VOICE_MODEL } from '@shared/quran/voice/model';
import type { PageModel } from '@shared/quran/recitePage';
import type { RecitePosition } from '@shared/quran/recite';
import { reportError } from '@shared/errors';
import { ayahWordsOf, wordsOnly } from '@shared/quran/quranText/ayahWords';
import { printedPages } from '@shared/quran/quranData';
import { ayahMushafWords } from '@/lib/mushaf';
import { useLatest } from '@/lib/hooks/useLatest';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnHidden } from '@/lib/hooks/useOnHidden';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { WAVES_KEPT } from '@/ui/VoiceWaves';
import { confirmLetters, loadVoiceModel, prepareSecondModel, voiceModelState, useVoiceDownload, useVoiceModel } from '@/lib/voice/voiceModel';

type Session = { follower: ReturnType<typeof createFollower>; recitation: ReturnType<typeof createRecitation>; stop: () => void };
const UNBROKEN: Silence<{ ayah: string; marks: AyahMarks }> = { before: [], rights: 0 };
export type VoiceProblem = 'denied' | 'undownloaded' | 'unheard';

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
  model: PageModel | null; position: RecitePosition | null; setPosition: (position: RecitePosition) => void; onPastEnd: () => void; onPlace: (key: string) => void;
}) {
  const state = useVoiceModel();
  const [on, setOn] = useState(false);
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState<VoiceProblem | null>(null);
  const downloaded = useVoiceDownload();
  const session = useRef<Session | null>(null);
  const [tally, setTally] = useState<Tally>(NOTHING_NOTED);
  const latestTally = useRef<Tally>(NOTHING_NOTED);
  const inSilence = useRef(UNBROKEN);
  const was = useRef({ model, reciting: !!position });
  const attempt = useRef(0);
  const busy = useRef(false);
  const asking = useRef(false);
  const heard = useSharedValue<number[]>([]);
  const latestHeard = useRef<number[]>([]);
  const latest = useLatest({ model, position, setPosition, onPastEnd, onPlace });

  const note = (next: Tally) => {
    latestTally.current = next;
    setTally(next);
  };

  const advance = (events: WordEvent[]) => {
    const { setPosition, onPastEnd } = latest.current;
    const recitation = session.current?.recitation;
    if (!recitation) return;
    let said = latestTally.current;
    for (const { key: ayah, place, heard } of recitation.said(events)) {
      const key = wordMarkKey(ayah, place);
      said = noted(said, key, heard);
      inSilence.current = afterWord(inSilence.current, heard, () => ({ ayah, marks: marksOfAyah(ayah) }));
      if (said.forgotten.has(key)) markForgotten(key);
      if (heard === 'right' && readAyahMarks()[key]) rememberAyah(key);
    }
    if (events.length) note(said);
    const next = recitation.advance();
    if (!next) return;
    const missed = new Set([...said.wrong, ...said.forgotten].map(markAyah));
    for (const ayah of next.ayat) if (!missed.has(ayah) && readAyahMarks()[ayah]) rememberAyah(ayah);
    setPosition(next.position);
    if (next.ended) onPastEnd();
  };

  const follow = () => {
    const { model, position } = latest.current;
    if (!session.current || !model || !position) return;
    session.current.recitation.goTo(model, position);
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
    asking.current = true;
    const permission = await requestRecordingPermissionsAsync().finally(() => { asking.current = false; });
    if (!live()) return;
    if (!permission.granted) { fail('denied'); return; }
    const listen = await loadVoiceModel();
    if (!live()) return;
    if (!listen) { fail(voiceModelState() === 'undownloaded' ? 'undownloaded' : 'unheard'); return; }
    if (!latest.current.position) { setStarting(false); return; }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    if (!live()) return;
    const basmala = ayahMushafWords('1:1');
    const follower = createFollower({ listen, symbols: VOICE_MODEL.symbols, basmala, confirm: confirmLetters });
    void prepareSecondModel();
    const recitation = createRecitation({ follower, basmala, book: quranBook, found: key => {
      for (const { ayah, marks } of [...inSilence.current.before].reverse()) restoreMarks(ayah, marks);
      inSilence.current = UNBROKEN;
      note(NOTHING_NOTED);
      latest.current.onPlace(key);
    } });
    const loudness = createLoudness(SAMPLE_RATE);
    let resample: ((samples: Float32Array) => Float32Array) | null = null;
    const microphone = openMicrophone(buffer => {
      resample ??= createResampler(buffer.sampleRate, buffer.channels);
      const sound = resample(new Float32Array(buffer.data));
      follower.hear(sound);
      latestHeard.current = [loudness(sound), ...latestHeard.current].slice(0, WAVES_KEPT);
      heard.set(latestHeard.current);
      void listenOn();
    });
    session.current = { follower, recitation, stop: microphone.stop };
    inSilence.current = UNBROKEN;
    note(NOTHING_NOTED);
    follow();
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
    follow();
  });
  useOnLeave(stop);
  useOnHidden(() => { if (!asking.current) stop(); });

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
