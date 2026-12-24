import { memo, useMemo } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { ayahPlace } from '@shared/quiz/sources';
import type { CaliphChunk, CaliphSheet, CaliphWord } from '@shared/scenes/caliphText';
import type { CaliphKey } from '@shared/scenes/caliphs';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import Preserved from '@/ui/Preserved';
import { Text } from '@/ui/Text';
import { CALIPH_ART, UI_FONT } from '@/lib/theme';
import { mix } from '../umar/model';
import type { CaliphFrame } from './frame';
import { go, GroundFade, part, type Shot } from './parts';
import { SHOTS } from './shots';

const RISE = 14;
const WORD_LAG = 0.05;
const LAG_MOST = 0.4;
const TITLE_LEAVES = 0.4;
const LEAVES = 0.42;
const TEXT_LINE = 1.92;

const Word = memo(function Word({ word, opens, t, size, tones }: { word: CaliphWord; opens: boolean; t: SharedValue<number>; size: number; tones: { ink: string; lit: string } }) {
  const lag = Math.min(LAG_MOST, word.nth * WORD_LAG);
  const { at } = word;
  const from = opens ? TITLE_LEAVES + lag / 2 : 0.1 + lag;
  const style = useAnimatedStyle(() => { const p = part(t.get(), at, from, from + (opens ? 0.4 : 0.5)); return { opacity: p, transform: [{ translateY: RISE * (1 - p) }] }; });
  return (
    <Animated.View style={style}>
      <Preserved passage={word.words} quran={tones.ink} selectable={false} style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: size * TEXT_LINE, color: word.lit ? tones.lit : tones.ink }} />
    </Animated.View>
  );
});

const onSheet = (now: number, from: number, next: number) => { 'worklet'; return go(now, from) * (1 - part(now, next, 0, LEAVES)); };

function Chunk({ chunk, sheet, first, last, f, t, tones, here }: { chunk: CaliphChunk; sheet: CaliphSheet; first: boolean; last: boolean; f: CaliphFrame; t: SharedValue<number>; tones: { ink: string; mute: string; lit: string };
  here: boolean }) {
  const next = last ? sheet.end + 1 : chunk.to + 1;
  const style = useAnimatedStyle(() => { const now = t.get(); return { opacity: last ? 1 : 1 - part(now, next, 0, LEAVES), transform: [{ translateY: last ? 0 : -RISE * part(now, next, 0, LEAVES) }] }; });
  const isnad = useAnimatedStyle(() => ({ opacity: part(t.get(), chunk.from, TITLE_LEAVES, 1) }));
  const { note } = sheet.page;
  const noted = note ? sheet.cue[note.with] : 0;
  const beside = useAnimatedStyle(() => { const p = go(t.get(), noted); return { opacity: p, transform: [{ translateY: RISE * (1 - p) }] }; });
  return (
    <Animated.View aria-hidden={!here} accessibilityElementsHidden={!here} importantForAccessibility={here ? 'auto' : 'no-hide-descendants'}
      style={[{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center', gap: 8 }, style]}>
      {first && sheet.isnad ? (
        <Animated.View style={isnad}>
          <Preserved passage={sheet.isnad} quran={tones.mute} selectable={false} style={{ fontFamily: UI_FONT, fontSize: f.isnad, lineHeight: f.isnad * 1.75, color: tones.mute, textAlign: 'center' }} />
        </Animated.View>
      ) : null}
      <View accessible style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: f.text * 0.28 }}>
        {chunk.words.map((word, i) => <Word key={i} word={word} opens={word.at === sheet.start + 1} t={t} size={f.text} tones={tones} />)}
      </View>
      {last && note ? (
        <Animated.View style={[{ marginTop: 10 }, beside]}>
          <Text style={{ fontFamily: UI_FONT, fontSize: f.text * 0.8, lineHeight: f.text * 1.6, color: tones.lit, textAlign: 'center' }}>{note.words}</Text>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

function Title({ sheet, f, caliph }: { sheet: CaliphSheet; f: CaliphFrame; caliph: CaliphKey }) {
  const { lit } = CALIPH_ART[caliph];
  const { ayah, title } = sheet.page;
  if (ayah) return (
    <AyahFlow menu={ayah.key} color={lit} center zoom={1.3} style={{ alignSelf: 'stretch' }}>
      {ayah.words.split(' ').map((word, i) => <AyahWords key={i}>{`${i ? ' ' : ''}${word}`}</AyahWords>)}
    </AyahFlow>
  );
  return <Text accessibilityRole="header" style={{ fontFamily: UI_FONT, fontSize: f.title, lineHeight: f.title * 1.8, color: lit, textAlign: 'center' }}>{title}</Text>;
}

export function Sheet({ sheet, caliph, f, t, life, step }: { sheet: CaliphSheet; caliph: CaliphKey; f: CaliphFrame; t: SharedValue<number>; life: SharedValue<number>; step: number }) {
  const tones = CALIPH_ART[caliph];
  const { start } = sheet;
  const next = sheet.end + 1;
  const Drawn = SHOTS[sheet.page.text];
  const shot: Shot = useMemo(() => ({ k: f.k, t, life, from: start, cue: sheet.cue }), [f.k, t, life, start, sheet.cue]);
  const picture = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: onSheet(now, start, next), transform: [{ scale: mix(1.07, 1, go(now, start)) + 0.05 * go(now, next) }] };
  });
  const text = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: onSheet(now, start, next), transform: [{ translateY: f.H * 0.08 * (1 - go(now, start)) - f.H * 0.06 * go(now, next) }] };
  });
  const title = useAnimatedStyle(() => { const p = part(t.get(), start + 1, 0, TITLE_LEAVES); return { opacity: 1 - p, transform: [{ translateY: -RISE * p }] }; });
  const here = step >= start && step < next;
  const titled = here && step === start;
  const refs = sheet.page.ayah ? `${ayahPlace(sheet.page.ayah.key)} · ${sheet.page.ref}` : sheet.page.ref;
  return (
    <View pointerEvents={here ? 'box-none' : 'none'} style={{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }} aria-hidden={!here} accessibilityElementsHidden={!here}
      importantForAccessibility={here ? 'auto' : 'no-hide-descendants'}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.art, overflow: 'hidden' }, picture]}>
        <View style={{ position: 'absolute', left: 0, top: -f.lift, width: f.W, height: 528 * f.k }}><Drawn {...shot} /></View>
        <GroundFade height={f.art} solid={0.05} fade={0.3} tone={tones.ground} />
      </Animated.View>
      <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', left: f.left, right: f.right, top: f.titleTop, height: f.bottom - f.titleTop }, text]}>
        <Animated.View pointerEvents={titled ? 'box-none' : 'none'} aria-hidden={!titled} accessibilityElementsHidden={!titled} importantForAccessibility={titled ? 'auto' : 'no-hide-descendants'}
          style={[{ position: 'absolute', left: 0, right: 0, top: 0 }, title]}>
          <Title sheet={sheet} f={f} caliph={caliph} />
        </Animated.View>
        <View pointerEvents="none" style={{ flex: 1 }}>
          {sheet.chunks.map((chunk, i) => (
            <Chunk key={chunk.from} chunk={chunk} sheet={sheet} first={i === 0} last={i === sheet.chunks.length - 1} f={f} t={t} tones={tones} here={here && step >= chunk.from && step <= chunk.to} />
          ))}
        </View>
        <Text style={{ fontFamily: UI_FONT, fontSize: 12, lineHeight: 18, color: tones.mute, textAlign: 'center' }}>{refs}</Text>
      </Animated.View>
    </View>
  );
}

