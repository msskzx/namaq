import { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { openPerson } from '@/lib/ways';
import { stepClause, type GraphNode, type JoinStep as Step, type Tie } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import Pickable from '@/ui/Pickable';
import NameBox, { NameWithClose } from './NameBox';
import TieSheet from './TieSheet';
import JustAdded from '@/ui/JustAdded';
import { CARD, type Palette } from '@/lib/theme';
import { PROPHET, tiesGraph, personName, sentenceName } from '@/lib/tarajim';
import { besideFather } from '@/lib/ringName';
import { useLinked } from '@/lib/linksOff';
import { DOUBT, kindColor } from '@/lib/tieColours';
import { draw, layout, LABEL_H, LOOSE_W, NODE_H, pairOf, WORD_SIZE, type Drawing, type Label } from '@/lib/tiesDrawing';
import { drawnFrom, MovedPart, TieStroke, TiesFrame, useKept, useTiesTurn } from './TiesMotion';

const DIM = 0.25;
const PAST_EDGE = 12;
export const DOUBT_DASH = '6 5';
export const DoubtKey = ({ palette }: { palette: Palette }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    <Svg width={22} height={4}><Line x1={0} y1={2} x2={22} y2={2} stroke={palette.muted} strokeWidth={2} strokeDasharray={DOUBT_DASH} /></Svg>
    <Text style={{ color: palette.muted, fontSize: 13 }}>{DOUBT}</Text>
  </View>
);

const firstName = (node: GraphNode) => sentenceName(node).split(/\s+بنت?\s+/u)[0];

const middle = (label: Label) => ({ x: label.left + label.width / 2, y: label.top + label.height / 2 });

export default function TiesChain({ nodes, steps, first, picked, width, palette, inCard = false, focus = [], onFocus, onRemove, added, still }: {
  nodes: readonly string[]; steps: readonly Step[]; first: string; picked: readonly string[]; width: number; palette: Palette;
  inCard?: boolean; focus?: readonly string[]; onFocus?: (focus: string[]) => void;
  onRemove?: (slug: string) => void;
  added?: string;
  still?: boolean;
}) {
  const joinedTo = (slug: string) => steps.flatMap(step => (step.from === slug ? [step.to] : step.to === slug ? [step.from] : []));
  const lit = (step: Step) => !focus.length || (focus.length === 2 ? focus.includes(step.from) && focus.includes(step.to) : focus.includes(step.from) || focus.includes(step.to));
  const toggle = (next: string[]) => onFocus?.([...focus].sort().join('|') === [...next].sort().join('|') ? [] : next);
  const linked = useLinked();
  const [tall, setTall] = useState<Record<string, number>>({});
  const [shown, setShown] = useState<Tie | undefined>();
  const sentenceOf = (slug: string): Tie | undefined => {
    const step = steps.find(s => (s.from === slug || s.to === slug) && s.kind !== 'inlaw');
    return step && step.kind !== 'inlaw' ? { to: slug, kind: step.kind, link: step.link } : undefined;
  };
  const raw = useMemo(() => layout(nodes, steps, first, width, slug => tall[slug] ?? NODE_H), [nodes, steps, first, width, tall]);
  const who = [...nodes].sort().join();
  const { now: { place, height, lines }, before, nth } = useKept<typeof raw, Drawing>(`${who} ${steps.map(pairOf).sort().join()}`, raw, (next, last) => draw(next, steps, width, last));
  const { box, at, turn } = useTiesTurn(nth, { id: onFocus ? undefined : who, still });
  const motion = { at, turn };
  const drew = new Map(before?.lines.map(line => [line.pair, line]));
  const fresh = lines.filter(line => !drew.has(line.pair)).map(line => line.pair);
  const draws = (pair: string) => (drew.has(pair) ? undefined : drawnFrom(fresh.indexOf(pair), fresh.length, !before));
  const ground = inCard ? palette.card : palette.paper;
  const nameOf = (node: GraphNode) => <Text numberOfLines={inCard && !onRemove ? 1 : 2} style={{ color: palette.ink, fontSize: inCard ? 15 : 14, fontWeight: picked.includes(node.slug) ? '700' : '400', textAlign: 'center' }}>{besideFather(node, joinedTo(node.slug), nodes)}</Text>;
  return (
    <TiesFrame box={box} {...motion} height={height} before={before?.height} style={{ width, alignSelf: 'center' }}>
      {onFocus && focus.length > 0 && (
        <View style={{ position: 'absolute', left: 0, top: 0 }}>
          <Pickable picked={false} onPick={() => onFocus([])} label="أظهر الصلات كلها"><View style={{ width, height }} /></Pickable>
        </View>
      )}
      <Svg width={width} height={height} style={{ position: 'absolute' }} pointerEvents="none">
        {lines.map(({ pair, step, who, of }) => (
          <TieStroke key={pair} {...motion} from={place.get(who)!} to={place.get(of)!} wasFrom={before?.place.get(who)} wasTo={before?.place.get(of)}
            draws={draws(pair)} color={kindColor(palette, step.kind)} strength={lit(step) ? 1 : DIM} dash={step.link.disputed ? DOUBT_DASH : undefined} />
        ))}
      </Svg>
      {lines.map(({ pair, step, word, doubt, label }) => {
        const said = steps.filter(other => pairOf(other) === pair).map(other => stepClause(tiesGraph(), other, firstName)).join('، و');
        const text = { textAlign: 'center' as const, color: kindColor(palette, step.kind), fontSize: WORD_SIZE, lineHeight: LABEL_H };
        const words = (
          <>
            <Text numberOfLines={1} style={text}>{word}</Text>
            {doubt !== '' && <Text numberOfLines={1} style={{ ...text, color: palette.muted }}>{doubt}</Text>}
          </>
        );
        const was = drew.get(pair);
        return (
          <MovedPart key={`l${pair}`} {...motion} to={middle(label)} was={was && middle(was.label)} says={draws(pair)} strength={lit(step) ? 1 : DIM}
            accessible={!onFocus} accessibilityLabel={onFocus ? undefined : said} style={{ position: 'absolute', ...label, backgroundColor: ground }}>
            {onFocus
              ? <Pickable picked={focus.length === 2 && lit(step)} onPick={() => toggle([step.from, step.to])} label={said}><View style={{ width: label.width }}>{words}</View></Pickable>
              : words}
          </MovedPart>
        );
      })}
      {nodes.map(slug => {
        const node = tiesGraph().nodes.get(slug)!;
        const spot = place.get(slug)!;
        const was = before?.place.get(slug);
        const dim = focus.length > 0 && slug !== PROPHET && !focus.includes(slug) && !steps.some(step => lit(step) && (step.from === slug || step.to === slug));
        const removes = onRemove && picked.includes(slug);
        const open = node.inApp && linked ? () => openPerson(slug) : () => setShown(sentenceOf(slug));
        return (
          <MovedPart key={slug} {...motion} to={spot} was={was} joins={!!before && !was} strength={dim ? DIM : 1}
            onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); if (h !== spot.h && (h > NODE_H || tall[slug])) setTall(t => ({ ...t, [slug]: h })); }}
            style={{ position: 'absolute', left: spot.x - spot.w / 2, top: spot.y - spot.h / 2, width: spot.w, minHeight: NODE_H, justifyContent: 'center', alignItems: inCard ? 'center' : 'stretch' }}>
            {removes ? <JustAdded on={added === slug} corner={CARD.borderRadius} palette={palette}><NameWithClose palette={palette} name={personName(node)} role={node.inApp && linked ? 'link' : 'button'} onPress={open} onRemove={() => onRemove(slug)} least={Math.min(spot.w, LOOSE_W)} most={2 * (Math.min(spot.x, width - spot.x) + PAST_EDGE)}>{nameOf(node)}</NameWithClose></JustAdded> : <NameBox palette={palette} pad={inCard ? [6, 12] : [6, 8]} accessibilityRole={!inCard && node.inApp && linked ? 'link' : 'button'} accessibilityLabel={personName(node)} onPress={open}
              style={{ minHeight: 44, minWidth: Math.min(spot.w, LOOSE_W), justifyContent: 'center' }}>
              {nameOf(node)}
            </NameBox>}
          </MovedPart>
        );
      })}
      <TieSheet tie={shown} onClose={() => setShown(undefined)} palette={palette} />
    </TiesFrame>
  );
}
