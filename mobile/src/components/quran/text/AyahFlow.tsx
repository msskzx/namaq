import { Children, cloneElement, createContext, Fragment, isValidElement, useContext, useId, useState, useSyncExternalStore, type ComponentRef, type ReactElement, type ReactNode, type Ref } from 'react';
import { View, type TextStyle, type ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { usePageWidth } from '@/ui/column';
import { Text } from '@/ui/Text';
import { useCopied } from '@/ui/copySlot';
import { QURAN_FONT, tajweedBands, usePalette, type Palette } from '@/lib/theme';
import { markTone, type WordMark } from '@/lib/marks';
import { CARD_MARGINS, FLOW_LINE, flowFontSize, WORD_GAP, wordFontSize } from '@shared/quran/quranText/flow';
import { mushafText } from '@shared/quran/mushafText';
import { tajweedColours } from '@/lib/settings';
import WordBand from '@/ui/WordBand';
import SavedCircle from '@/ui/SavedCircle';
import { AyahMenuPress, type AyahMenuKeys } from '@/ui/AyahMenuPress';
import { HeldAyahContext } from '@/ui/ayahMenuContext';
import type { WordAddress } from '@/lib/hooks/useWordViews';
import { useWordViews } from '@/lib/hooks/useWordViews';
import QuranLines, { type Piece } from './QuranLines';
import TajweedLetters from './TajweedLetters';
import { ayahNumberIn, flowPieces, signsOnly } from '@shared/quran/quranText/flowPieces';
import { bandJoins, type BandJoin } from '@shared/quran/quranText/bands';

const FlowSize = createContext({ size: 0, color: '', row: false, tajweed: false });
const InItem = createContext(false);
const HoldWord = createContext<ReturnType<typeof useWordViews>['hold'] | null>(null);

export const useAyahSize = () => useContext(FlowSize).size;

const READING_WIDTH = 560;
export const flowLine = (width: number) => flowFontSize(Math.min(width, READING_WIDTH)) * FLOW_LINE;

export const cardFlowWidth = (screen: number) => screen - CARD_MARGINS;

export default function AyahFlow({ children, color, menu, row = false, center = false, screen: fromScreen = false, lines, fades = false, ground, zoom = 1, sweep, style }: { children: ReactNode; color: string;
  menu: AyahMenuKeys;
  row?: boolean;
  center?: boolean;
  screen?: boolean;
  lines?: number;
  fades?: boolean;
  ground?: string;
  zoom?: number;
  sweep?: SharedValue<number>;
  style?: ViewStyle }) {
  const screen = usePageWidth();
  const [measured, setMeasured] = useState(0);
  const width = measured || screen - CARD_MARGINS;
  const size = flowFontSize(Math.min(fromScreen ? screen - CARD_MARGINS : width, READING_WIDTH)) * zoom;
  const { hold, wordAt, boxesOf, linesOf } = useWordViews();
  const palette = usePalette();
  const [coloured] = tajweedColours.use();
  const tajweed = coloured && color === palette.ink;
  const bands = tajweed ? tajweedBands(palette) : palette;
  const from = useId();
  const store = useContext(HeldAyahContext);
  const mine = useSyncExternalStore(store?.subscribe ?? unheld, () => { const now = store?.read(); return now?.from === from ? now : null; });
  const holds = mine ? heldIn(mine.key, mine.words, menu) : undefined;
  useCopied(() => ({ kind: 'ayah', text: row ? rowText(children) : mushafText(runsOf(children).map(run => run.text).join('')) }));
  return (
    <AyahMenuPress menu={menu} palette={palette} from={from} wordAt={wordAt} boxesOf={boxesOf} linesOf={linesOf}>
    <View style={style} onLayout={event => setMeasured(event.nativeEvent.layout.width)}>
      <HoldWord.Provider value={hold}>
      <InItem.Provider value={false}>
      <FlowSize.Provider value={{ size, color, row, tajweed }}>
        {row
          ? <View style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', columnGap: size * WORD_GAP }}>{joined(bands, children, holds)}</View>
          : <FlowText size={size} color={color} center={center} lines={lines} fades={fades} ground={ground} guess={width} holds={holds} sweep={sweep}>{children}</FlowText>}
      </FlowSize.Provider>
      </InItem.Provider>
      </HoldWord.Provider>
    </View>
    </AyahMenuPress>
  );
}

const unheld = () => () => {};

type Holds = (place: WordAddress | undefined) => { lit: boolean; chosen: boolean };

const heldIn = (key: string, words: { from: number; to: number } | undefined, menu: AyahMenuKeys): Holds => {
  const only = menu === key || (Array.isArray(menu) && menu.length === 1 && menu[0] === key);
  return place => {
    const inAyah = place ? place.key === key : only;
    return { lit: inAyah, chosen: inAyah && !!words && place !== undefined && place.word >= words.from && place.word <= words.to };
  };
};

const held = <T extends { lit?: boolean; chosen?: boolean; place?: WordAddress }>(word: T, holds?: Holds): T => {
  if (!holds) return word;
  const now = holds(word.place);
  return { ...word, lit: !!word.lit || now.lit, chosen: !!word.chosen || now.chosen };
};

type Run = { text: string; look?: Shown; mark?: WordMark; lit: boolean; chosen?: boolean; forgot?: boolean; saved?: boolean; onPress?: () => void; place?: WordAddress };

function runsOf(node: ReactNode): Run[] {
  if (typeof node === 'string' || typeof node === 'number') return [{ text: String(node), lit: false }];
  if (Array.isArray(node)) return node.flatMap(runsOf);
  if (!isValidElement(node)) return [];
  if (node.type === Fragment) return runsOf((node.props as { children?: ReactNode }).children);
  if (node.type !== AyahWords) throw new Error('AyahFlow draws only AyahWords, text and fragments');
  const { children, look, mark, lit = false, chosen, forgot, saved, onPress, place } = node.props as Parameters<typeof AyahWords>[0];
  return [{ text: children, look, mark, lit, chosen, forgot, saved, onPress, place }];
}

const BOLD = new Set<TextStyle['fontWeight']>(['700', 'bold']);

const piecesOf = (runs: Run[]): Piece<Run>[] => flowPieces<Run>(runs, text => ({ text, lit: false }))
  .map(piece => ({ text: piece.text, bold: piece.runs.some(run => BOLD.has(run.look?.fontWeight)), words: piece.runs, newLine: piece.newLine }));

function markedRuns(pieces: ReturnType<typeof piecesOf>): [number, number][] {
  const isMarked = (piece: typeof pieces[number]) => !!piece?.words.some(run => run.lit || run.mark);
  const starts = pieces.flatMap((piece, at) => (isMarked(piece) && !isMarked(pieces[at - 1]) ? [at] : []));
  const ends = pieces.flatMap((piece, at) => (isMarked(piece) && !isMarked(pieces[at + 1]) ? [at] : []));
  return starts.length ? starts.map((from, i) => [from, ends[i]]) : [[0, 0]];
}

function FlowText({ children, size, color, center, lines, fades, ground, guess, holds, sweep }: { children: ReactNode; size: number; color: string; center: boolean; lines?: number; fades: boolean; ground?: string; guess: number;
  holds?: Holds; sweep?: SharedValue<number> }) {
  const plain = usePalette();
  const palette = useContext(FlowSize).tajweed ? tajweedBands(plain) : plain;
  const runs = runsOf(children);
  const pieces = piecesOf(runs.map(run => held(run, holds)).map(run => ({ ...run, look: wordLook(palette, run) })));
  const marked = fades ? markedRuns(piecesOf(runs)) : undefined;
  const hold = useContext(HoldWord);
  const pressed = pieces.some(piece => piece.words.some(run => run.onPress));
  const style = { fontFamily: QURAN_FONT, fontSize: size, lineHeight: size * FLOW_LINE, color, writingDirection: 'rtl' as const };
  return (
    <QuranLines pieces={pieces} size={size} color={color} guess={guess} center={center} lines={lines} fade={fades ? palette : undefined} ground={ground} around={marked} label={pressed ? undefined : mushafText(pieces.map(piece => piece.text).join(' '))}
      band={bandOf} sweep={sweep} tailOf={tailOf}
      draw={(piece, at) => {
        const place = piece.words.find(run => run.place)?.place;
        const words = (part: string, runs: Run[], ref?: ReturnType<NonNullable<typeof hold>>) => (
          <Text key={part} style={style} ref={ref}>
            {runs.map((run, k) => <AyahWords key={k} look={unbanded(run, piece)} banded={onBand(run)} place={run.place} onPress={run.onPress}>{run.text}</AyahWords>)}
          </Text>
        );
        const ref = place && hold ? hold(place.key, place.word) : undefined;
        const saved = piece.words.findIndex(run => run.saved);
        if (saved < 0) return words(String(at), piece.words, ref);
        return (
          <View key={at} style={{ flexDirection: 'row', alignItems: 'center' }}>
            {saved > 0 && words('before', piece.words.slice(0, saved), ref)}
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <SavedCircle size={size} palette={palette} />
              {words('saved', [piece.words[saved]], saved > 0 ? undefined : ref)}
            </View>
            {saved < piece.words.length - 1 && words('after', piece.words.slice(saved + 1))}
          </View>
        );
      }} />
  );
}

const onBand = ({ lit, chosen, forgot }: { lit?: boolean; chosen?: boolean; forgot?: boolean }) => !!(lit || chosen || forgot);

const runBand = (run: Run) => run.look?.backgroundColor as string | undefined;
const bandOf = (piece: Piece<Run>) => {
  const runs = piece.words.filter(run => !signsOnly(run.text) || ayahNumberIn(run.text));
  const tone = runs.length ? runBand(runs[0]) : undefined;
  return tone && runs.every(run => runBand(run) === tone) ? tone : undefined;
};
const tailOf = (piece: Piece<Run>) => {
  const last = piece.words.length - 1;
  if (last < 1 || !ayahNumberIn(piece.words[last].text)) return null;
  return { head: { ...piece, words: piece.words.slice(0, last), text: piece.words.slice(0, last).map(run => run.text).join('') },
    tail: { ...piece, words: [piece.words[last]], text: piece.words[last].text } };
};
const unbanded = (run: Run, piece: Piece<Run>) => (bandOf(piece) ? { ...run.look, backgroundColor: undefined } : run.look);

export type WordLook = Pick<TextStyle, 'color' | 'fontWeight' | 'textDecorationLine' | 'textDecorationColor' | 'textShadowColor' | 'textShadowRadius'>;
export type SwatchLook = WordLook & { backgroundColor?: string };
type Shown = SwatchLook;

export function AyahWords({ children, look, mark, lit = false, chosen = false, forgot = false, saved = false, banded = onBand({ lit, chosen, forgot }), join, box, onPress, place }: { children: string; look?: WordLook;
  mark?: WordMark;
  lit?: boolean;
  chosen?: boolean;
  forgot?: boolean;
  saved?: boolean;
  banded?: boolean;
  join?: BandJoin;
  box?: (word: ReactElement) => ReactElement;
  onPress?: () => void;
  place?: WordAddress }) {
  const { size, color, row, tajweed } = useContext(FlowSize);
  if (useContext(InItem)) throw new Error('A word in a row of AyahFlow is its own child of the row, never inside a RowItem, so its band joins its neighbours');
  const plain = usePalette();
  const palette = tajweed ? tajweedBands(plain) : plain;
  const style = { fontFamily: QURAN_FONT, fontSize: size, lineHeight: size * FLOW_LINE, color, writingDirection: 'rtl' as const };
  const shown = wordLook(palette, { look, mark, lit, chosen, forgot });
  const { backgroundColor, ...rest } = shown;
  const words = mushafText(children);
  const text = <Text style={{ ...style, ...(row ? rest : shown) }}>{tajweed && place && (!shown.color || (banded && shown.color === palette.ink)) ? <TajweedLetters text={words} place={place} palette={banded ? palette : plain} /> : words}</Text>;
  const pressable = onPress ? <Text onPress={onPress} accessibilityRole="link">{text}</Text> : text;
  if (!row) return pressable;
  const word = saved ? <View style={{ alignItems: 'center', justifyContent: 'center' }}><SavedCircle size={size} palette={palette} />{pressable}</View> : pressable;
  const band = <WordBand tone={backgroundColor} join={join} gap={size * WORD_GAP}>{word}</WordBand>;
  return box ? box(band) : band;
}

export function RowItem({ children }: { children: ReactNode }) {
  return <InItem.Provider value>{children}</InItem.Provider>;
}

type Marked = { look?: Shown; mark?: WordMark; lit?: boolean; chosen?: boolean; forgot?: boolean };

const wordLook = (palette: Palette, { look, mark, lit = false, chosen = false, forgot = false }: Marked): Shown =>
  inked(palette, { ...toneOf(palette, { mark, lit, chosen, forgot }), ...look });

const wordBand = (palette: Palette, word: Marked) => wordLook(palette, word).backgroundColor;

export const flat = (children: ReactNode, under = ''): ReactElement[] => Children.toArray(children).filter(isValidElement).flatMap(child => (child.type === Fragment
  ? flat((child.props as { children?: ReactNode }).children, `${under}${child.key}/`)
  : [cloneElement(child, { key: `${under}${child.key}` })]));

type WordsProps = Parameters<typeof AyahWords>[0];

const rowText = (children: ReactNode) => mushafText(flat(children).map(child => (child.type === AyahWords ? (child.props as WordsProps).children : '…')).join(' '));

const oneWordEach = (child: ReactElement): ReactElement[] => {
  if (child.type !== AyahWords) return [child];
  const props = child.props as WordsProps;
  if (props.place || props.onPress || props.box || props.saved) return [child];
  const pieces = flowPieces([{ text: props.children }], text => ({ text }));
  return pieces.length > 1 ? pieces.map((piece, at) => cloneElement(child as ReactElement<WordsProps>, { key: `${child.key}~${at}`, children: piece.text })) : [child];
};

function joined(palette: Palette, children: ReactNode, holds?: Holds) {
  const items = flat(children).flatMap(oneWordEach).map(child => (child.type === AyahWords && holds
    ? cloneElement(child as ReactElement<Parameters<typeof AyahWords>[0]>, held(child.props as Parameters<typeof AyahWords>[0], holds))
    : child));
  items.forEach(child => {
    if (child.type !== AyahWords && child.type !== RowItem) throw new Error('A row of AyahFlow holds only AyahWords and RowItem (blanks, badges, signs), so every word reaches the band join');
  });
  const tones = items.map(child => (child.type === AyahWords ? wordBand(palette, child.props as Parameters<typeof AyahWords>[0]) : undefined));
  const joins = bandJoins(tones);
  return items.map((child, at) => (child.type === AyahWords ? cloneElement(child as ReactElement<Parameters<typeof AyahWords>[0]>, { join: joins[at] }) : child));
}

const inked = (palette: Palette, look: Shown): Shown => (look.backgroundColor && look.color !== 'transparent' ? { ...look, color: palette.ink } : look);

const toneOf = (palette: Palette, { mark, lit, chosen, forgot }: { mark?: WordMark; lit: boolean; chosen: boolean; forgot: boolean }): Shown => {
  const band = chosen ? palette.bands.word : lit ? palette.bands.mark : forgot ? palette.bands.forgot : mark && markTone(palette, mark);
  return band ? { backgroundColor: band } : {};
};

export const useWordSize = () => wordFontSize(usePageWidth());

export type WordPlace = Pick<TextStyle, 'flex' | 'flexShrink' | 'minWidth' | 'maxWidth' | 'textAlign' | 'alignSelf'>;

export function QuranWord({ children, look, place, lines, header = false }: { children: string; look?: SwatchLook; place?: WordPlace;
  lines?: number;
  header?: boolean }) {
  const size = useWordSize();
  const { ink } = usePalette();
  return (
    <Text numberOfLines={lines} accessibilityRole={header ? 'header' : undefined}
      style={{ color: ink, fontFamily: QURAN_FONT, fontSize: size, lineHeight: size * FLOW_LINE, writingDirection: 'rtl', ...place, ...look }}>{mushafText(children)}</Text>
  );
}

export function TreeText({ ref, children, look, center = false }: { ref?: Ref<ComponentRef<typeof Text>>; children: ReactNode; look?: SwatchLook; center?: boolean }) {
  const size = useWordSize();
  const { ink } = usePalette();
  return <Text ref={ref} style={{ color: ink, fontFamily: QURAN_FONT, fontSize: size, lineHeight: size * FLOW_LINE, writingDirection: 'rtl', textAlign: center ? 'center' : undefined, ...look }}>{children}</Text>;
}

export function MiniQuran({ share, children, look, lines, center = true }: { share: number; children: ReactNode; look?: SwatchLook; lines?: number; center?: boolean }) {
  const size = useWordSize() * share;
  const { ink } = usePalette();
  return <Text numberOfLines={lines} style={{ color: ink, fontFamily: QURAN_FONT, fontSize: size, lineHeight: size * FLOW_LINE, textAlign: center ? 'center' : undefined, ...look }}>{children}</Text>;
}
