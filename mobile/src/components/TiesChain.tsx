import { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { openPerson } from '@/lib/ways';
import { stepClause, tieName, turned, type GraphNode, type JoinStep as Step, type StepKind, type Tie } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import Pickable from '@/ui/Pickable';
import Card from '@/ui/Card';
import Chip from '@/ui/Chip';
import TieSheet from './TieSheet';
import type { Palette } from '@/lib/theme';
import { tiesGraph, personName, sentenceName } from '@/lib/tarajim';
import { useLinked } from '@/lib/linksOff';
import { arrange, ARROW, edge, mirrored } from '@/lib/tiesLayout';
import { drawnFrom, MovedPart, TieStroke, TiesFrame, useKept, useTiesTurn, type Box } from './TiesMotion';

export const kindColor = (palette: Palette, kind: StepKind) =>
  ({ parent: palette.ties.lineage, child: palette.ties.lineage, spouse: palette.ties.spouse, sibling: palette.ties.sibling, cousin: palette.ties.cousin, inlaw: palette.ties.inlaw, companion: palette.muted, accompanied: palette.muted })[kind];

const NODE_W = 220;
const GAP = 8;
const NODE_H = 44;
const ROW = 116;
const LABEL_W = 90;
const CROWDED = 48;
const LABEL_H = 28;
const ROW_FAN = 124;
const READABLE_W = 120;
const LOOSE_W = 132;
const LINK = 150;
const DIM = 0.25;
export const DOUBT = 'على خلاف';
export const DOUBT_DASH = '6 5';
export const DoubtKey = ({ palette }: { palette: Palette }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    <Svg width={22} height={4}><Line x1={0} y1={2} x2={22} y2={2} stroke={palette.muted} strokeWidth={2} strokeDasharray={DOUBT_DASH} /></Svg>
    <Text style={{ color: palette.muted, fontSize: 13 }}>{DOUBT}</Text>
  </View>
);

const firstName = (node: GraphNode) => sentenceName(node).split(/\s+بنت?\s+/u)[0];

type Place = Box;

function layout(nodes: readonly string[], steps: readonly Step[], first: string, width: number, tall: (slug: string) => number) {
  const depth = new Map<string, number>([[first, 0]]);
  for (let changed = true; changed;) {
    changed = false;
    for (const step of steps) {
      for (const [a, b] of [[step.from, step.to], [step.to, step.from]]) {
        if (depth.has(a) && !depth.has(b)) { depth.set(b, depth.get(a)! + 1); changed = true; }
      }
    }
  }
  const apart = nodes.some(node => !depth.has(node));
  const last = Math.max(0, ...depth.values());
  for (const node of nodes) if (!depth.has(node)) depth.set(node, last + 1);
  const rows = new Map<number, string[]>();
  for (const node of nodes) rows.set(depth.get(node)!, [...(rows.get(depth.get(node)!) ?? []), node]);
  const xs = new Map<string, { x: number; w: number }>();
  for (const members of rows.values()) {
    const w = Math.min(NODE_W, (width - GAP * (members.length - 1)) / members.length);
    members.forEach((node, i) => xs.set(node, { x: width / 2 + (i - (members.length - 1) / 2) * (w + GAP), w }));
  }
  const crowded = new Set<number>();
  const lastRow = Math.max(0, ...rows.keys());
  for (let row = 0; row < lastRow; row++) {
    const mids = steps.filter(step => Math.min(depth.get(step.from)!, depth.get(step.to)!) === row && depth.get(step.from) !== depth.get(step.to))
      .map(step => (xs.get(step.from)!.x + xs.get(step.to)!.x) / 2).sort((a, b) => a - b);
    if (mids.some((x, i) => i > 0 && x - mids[i - 1] < CROWDED)) crowded.add(row);
  }
  const half = (row: number) => Math.max(NODE_H, ...(rows.get(row) ?? []).map(tall)) / 2;
  const top = new Map<number, number>([[0, half(0) + 8]]);
  for (let row = 1; row <= lastRow; row++) top.set(row, top.get(row - 1)! + half(row - 1) + half(row) + (crowded.has(row - 1) ? ROW_FAN : ROW) - NODE_H);
  const place = new Map<string, Place>();
  for (const node of nodes) place.set(node, { ...xs.get(node)!, y: top.get(depth.get(node)!)!, h: Math.max(NODE_H, tall(node)) });
  const sideways = steps.some(step => depth.get(step.from) === depth.get(step.to));
  const fits = !apart && !sideways && [...xs.values()].every(at => at.w >= READABLE_W);
  const pairs = steps.map(step => ({ a: step.from, b: step.to }));
  const { at, relaxed } = arrange(nodes, pairs, place, fits, { w: LOOSE_W, h: NODE_H, width, link: LINK });
  if (relaxed) {
    const loose = new Map<string, Place>(nodes.map(node => [node, { ...at.get(node)!, w: LOOSE_W, h: Math.max(NODE_H, tall(node)) }]));
    return { place: loose, height: Math.max(...[...loose.values()].map(p => p.y + p.h / 2)) + 8, upright: false, fanned: () => false };
  }
  return { place, height: top.get(lastRow)! + half(lastRow) + 8, upright: true, fanned: (step: Step) => depth.get(step.from) !== depth.get(step.to) && crowded.has(Math.min(depth.get(step.from)!, depth.get(step.to)!)) };
}

const pairOf = (step: Step) => [step.from, step.to].sort().join('|');
type Label = { left: number; top: number; width: number; height: number };
type TieDrawn = { pair: string; step: Step; word: string; doubt: string; who: string; of: string; label: Label };
type Drawing = { place: ReadonlyMap<string, Place>; height: number; lines: TieDrawn[] };

function draw({ place: placed, height, upright, fanned }: ReturnType<typeof layout>, steps: readonly Step[], width: number, last?: Drawing): Drawing {
  const place = mirrored(placed, last?.place, { width, height, upright });
  const lines = steps.map(step => {
    const { word, doubt, who, of } = tieName(tiesGraph(), step);
    const p = place.get(who)!;
    const q = place.get(of)!;
    const a = edge(p, q, p.w / 2, p.h / 2);
    const tip = edge(q, p, q.w / 2, q.h / 2);
    return { pair: pairOf(step), step, word, doubt: step.link.disputed ? '' : doubt, who, of, p, q, mid: { x: (a.x + tip.x) / 2, y: (a.y + tip.y) / 2 } };
  }).reduce<{ pair: string; step: Step; word: string; doubt: string; who: string; of: string; p: Place; q: Place; mid: { x: number; y: number } }[]>((kept, line) => {
    const same = kept.find(other => other.pair === line.pair);
    if (same) same.word = `${same.word} · ${line.who === same.who ? line.word : tieName(tiesGraph(), turned(tiesGraph(), line.step)).word}`;
    else kept.push(line);
    return kept;
  }, []);
  const label = ({ step, doubt, p, q, mid }: typeof lines[number], i: number): Label => {
    const high = doubt ? 2 * LABEL_H : LABEL_H;
    if (fanned(step)) {
      const lower = p.y > q.y ? p : q;
      const clear = lower === q ? ARROW + 2 : 2;
      return { left: lower.x - lower.w / 2, top: lower.y - lower.h / 2 - clear - high, width: lower.w, height: high };
    }
    const room = Math.min(LABEL_W, ...lines.filter((_, j) => j !== i).map(other => (Math.abs(other.mid.y - mid.y) < LABEL_H ? Math.abs(other.mid.x - mid.x) - 6 : Infinity)));
    return { left: Math.max(0, Math.min(width - room, mid.x - room / 2)), top: mid.y - high / 2, width: room, height: high };
  };
  return { place, height, lines: lines.map((line, i) => ({ pair: line.pair, step: line.step, word: line.word, doubt: line.doubt, who: line.who, of: line.of, label: label(line, i) })) };
}
const middle = (label: Label) => ({ x: label.left + label.width / 2, y: label.top + label.height / 2 });

export default function TiesChain({ nodes, steps, first, picked, width, palette, inCard = false, focus = [], onFocus, still }: {
  nodes: readonly string[]; steps: readonly Step[]; first: string; picked: readonly string[]; width: number; palette: Palette;
  inCard?: boolean; focus?: readonly string[]; onFocus?: (focus: string[]) => void;
  still?: boolean;
}) {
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
        const text = { textAlign: 'center' as const, color: kindColor(palette, step.kind), fontSize: 13, lineHeight: LABEL_H };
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
        const dim = focus.length > 0 && !focus.includes(slug) && !steps.some(step => lit(step) && (step.from === slug || step.to === slug));
        const open = onFocus ? () => toggle([slug]) : node.inApp && linked ? () => openPerson(slug) : () => setShown(sentenceOf(slug));
        return (
          <MovedPart key={slug} {...motion} to={spot} was={was} joins={!!before && !was} strength={dim ? DIM : 1}
            onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); if (h !== spot.h && (h > NODE_H || tall[slug])) setTall(t => ({ ...t, [slug]: h })); }}
            style={{ position: 'absolute', left: spot.x - spot.w / 2, top: spot.y - spot.h / 2, width: spot.w, minHeight: NODE_H, justifyContent: 'center', alignItems: inCard ? 'center' : 'stretch' }}>
            {inCard
              ? <Chip label={personName(node)} on={false} role="button" onPress={open} palette={palette} />
              : (
                <Card palette={palette} pad={[6, 8]} picked={picked.includes(slug)} accessibilityRole={node.inApp && linked ? 'link' : 'button'} accessibilityLabel={personName(node)} onPress={open}>
                  <Text numberOfLines={2} style={{ color: palette.ink, fontSize: 14, textAlign: 'center' }}>{personName(node)}</Text>
                </Card>
              )}
          </MovedPart>
        );
      })}
      <TieSheet tie={shown} onClose={() => setShown(undefined)} palette={palette} />
    </TiesFrame>
  );
}
