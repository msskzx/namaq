import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { FadeEdge } from '@/ui/FadeCut';
import { DRAWN_ART, PAGE_GUTTER, usePalette } from '@/lib/theme';
import { POSTER_FONT } from '@/lib/fonts';
import { marksOver, markUnder } from '@shared/quran/nameMarks';
import { plainName } from '@shared/quran/normalize';
import { useInsideCard } from '@/ui/cardContext';

const TALL = 550;
const WIDE = 440;
const TOP = 14;
const UNDER_HEAD = 100;
const VEIL_FADE = 0.18;
const VEIL = 0.8;
const BIGGEST = 86;
const BIGGEST_OF_TWO = 58;
const LONG = 11;
const LETTER = 0.5;

const POSTER_BIGGEST = 76;
const POSTER_LONG = 13;
const POSTER_LETTER = 0.42;
const FOOT = 60;
const SON = 'بن';

const ROOM_UNDER = 14;
const ROOM_OVER = { stacked: 30, one: 18, none: -8 };

export function nameLines(name: string): string[] {
  const words = name.split(' ');
  if (name.length <= LONG || words.length < 2) return [name];
  const cuts = words.slice(1).map((_, at) => [words.slice(0, at + 1).join(' '), words.slice(at + 1).join(' ')]);
  return cuts.reduce((best, cut) => (Math.max(...cut.map(line => line.length)) < Math.max(...best.map(line => line.length)) ? cut : best));
}

export type Honorific = { sign: string; said: string };
export type CoverWords = { over?: string; name: string; main?: string; small?: string; poster?: true; honorific?: Honorific; story?: string };
export type CoverLook = { tone: string; darkInk?: boolean };

function posterLines(name: string): string[] {
  const [own, father] = name.split(` ${SON} `);
  if (father) return [own, SON, father];
  return plainName(name).length > POSTER_LONG ? nameLines(name) : [name];
}

type Shown = { words: CoverWords; title: string; look: CoverLook; width: number; height: number; underHead?: boolean; children: React.ReactNode };

function Poster({ words: { name, honorific, story, main, small }, look: { tone, darkInk = false }, width, height, underHead = false, children }: Shown) {
  const palette = usePalette();
  const side = useInsideCard() ? 0 : -PAGE_GUTTER;
  const k = Math.min(1, height / TALL, width / WIDE);
  const cut = posterLines(name);
  const size = Math.min(POSTER_BIGGEST * k, (width - PAGE_GUTTER * 2 - 40 * k) / (Math.max(...cut.map(each => each.length)) * POSTER_LETTER));
  const color = darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark;
  const gold = darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft;
  const rule = <View style={{ width: 34 * k, height: 1, backgroundColor: color, opacity: 0.5 }} />;
  const told = [main, small].filter(Boolean).join(' ');
  return (
    <View>
      <View pointerEvents="none" accessible accessibilityRole="header" accessibilityLabel={[name, honorific?.said, story].filter(Boolean).join(' ')}
        style={{ position: 'absolute', top: 0, left: side, right: side, zIndex: 1, paddingHorizontal: PAGE_GUTTER, paddingTop: underHead ? UNDER_HEAD : 26 * k, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, opacity: VEIL }}>
          <View style={{ height: '100%', backgroundColor: tone }} />
          <View style={{ height: height * VEIL_FADE, marginTop: -2 }}><FadeEdge height={height * VEIL_FADE} side="top" tone={tone} palette={palette} /></View>
        </View>
        {cut.map((each, at) => (
          <View key={each} style={{ flexDirection: 'row', alignItems: 'flex-end', ...(each === SON ? { marginTop: -size * 0.24, marginBottom: -size * 0.3 } : {}) }}>
            <Text allowFontScaling={false} style={{ fontFamily: POSTER_FONT, color, fontSize: each === SON ? size * 0.5 : size, lineHeight: each === SON ? size * 0.8 : size * 1.3, textAlign: 'center' }}>{each}</Text>
            {honorific && at === cut.length - 1 ? <><View style={{ width: 8 * k }} /><Text allowFontScaling={false} style={{ color: gold, fontSize: size * 0.42, lineHeight: size * 0.8 }}>{honorific.sign}</Text></> : null}
          </View>
        ))}
        {story ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 * k, marginTop: 10 * k }}>{rule}<Text maxFontSizeMultiplier={1.15} style={{ color, fontSize: 21 * k, lineHeight: 30 * k }}>{story}</Text>{rule}</View> : null}
      </View>
      {children}
      <View pointerEvents="none" style={{ position: 'absolute', left: side, right: side, bottom: 0, alignItems: 'center', paddingTop: FOOT * k, paddingBottom: 14 * k }}>
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>
          <View style={{ height: FOOT * k }}><FadeEdge height={FOOT * k} side="bottom" tone={tone} palette={palette} /></View>
          <View style={{ flex: 1, marginTop: -2, backgroundColor: tone }} />
        </View>
        <Text maxFontSizeMultiplier={1.15} style={{ color, fontSize: 16 * k, lineHeight: 24 * k }}>{told}</Text>
      </View>
    </View>
  );
}

export default function CoverName(props: Shown) {
  return props.words.poster ? <Poster {...props} /> : <Named {...props} />;
}

function Named({ words: { over, name, main, small }, title, look: { tone, darkInk = false }, width, height, underHead = false, children }: Shown) {
  const palette = usePalette();
  const side = useInsideCard() ? 0 : -PAGE_GUTTER;
  const k = Math.min(1, height / TALL, width / WIDE);
  const lines = nameLines(name);
  const letters = Math.max(...lines.map(line => plainName(line).length));
  const size = Math.min((lines.length > 1 ? BIGGEST_OF_TWO : BIGGEST) * k, (width - PAGE_GUTTER * 2) / (letters * LETTER));
  const color = darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark;
  const line = darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft;
  const words = (text: string, at: number) => <Text maxFontSizeMultiplier={1.15} style={{ color, fontSize: at * k, lineHeight: at * 1.45 * k, textAlign: 'center' }}>{text}</Text>;
  return (
    <View>
      <View pointerEvents="none" accessible accessibilityRole="header" accessibilityLabel={title}
        style={{ position: 'absolute', top: 0, left: side, right: side, zIndex: 1, paddingHorizontal: PAGE_GUTTER, paddingTop: underHead ? UNDER_HEAD : TOP * k, paddingBottom: 6 * k, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, opacity: VEIL }}>
          <View style={{ height: '100%', backgroundColor: tone }} />
          <View style={{ height: height * VEIL_FADE }}><FadeEdge height={height * VEIL_FADE} side="top" tone={tone} palette={palette} /></View>
        </View>
        {over ? words(over, 22) : null}
        <View style={{ marginTop: over ? ROOM_OVER[marksOver(name)] * k : 0 }}>
          {lines.map(each => <Text key={each} allowFontScaling={false} style={{ color, fontSize: size, lineHeight: size * (lines.length > 1 ? 1.4 : 1.6), textAlign: 'center' }}>{each}</Text>)}
        </View>
        {main || small ? <View style={{ width: 48 * k, height: 2, backgroundColor: line, marginTop: markUnder(name) ? ROOM_UNDER * k : 0, marginBottom: 8 * k }} /> : null}
        {main ? words(main, 22) : null}
        {small ? words(small, 17) : null}
      </View>
      {children}
    </View>
  );
}
