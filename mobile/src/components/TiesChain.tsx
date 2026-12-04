import { useMemo, useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Polygon } from 'react-native-svg';
import { goTo } from '@/lib/ways';
import { stepClause, tieName, turned, type GraphNode, type JoinStep as Step, type StepKind, type Tie } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import Pickable from '@/ui/Pickable';
import Card from '@/ui/Card';
import Chip from '@/ui/Chip';
import TieSheet from './TieSheet';
import type { Palette } from '@/lib/theme';
import { GRAPH, personName } from '@/lib/tarajim';
import { useLinked } from '@/lib/linksOff';
import { arrange } from '@/lib/tiesLayout';

export const kindColor = (palette: Palette, kind: StepKind) =>
  ({ parent: palette.ties.lineage, child: palette.ties.lineage, spouse: palette.ties.spouse, sibling: palette.ties.sibling, cousin: palette.ties.cousin, inlaw: palette.ties.inlaw, companion: palette.muted, accompanied: palette.muted })[kind];

export function edge(a: { x: number; y: number }, b: { x: number; y: number }, hw: number, hh: number) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity, 1);
  return { x: a.x + dx * t, y: a.y + dy * t };
}

const NODE_W = 220;
const GAP = 8;
const NODE_H = 44;
const ROW = 116;
const LABEL_W = 90;
const CROWDED = 48;
const LABEL_H = 28;
const ROW_FAN = 124;
const ARROW = 9;
const ARROW_HALF = 5;
const READABLE_W = 120;
const LOOSE_W = 132;
const LINK = 150;
const DIM = 0.25;
export function arrowHead(tip: { x: number; y: number }, u: { x: number; y: number }) {
  const back = { x: tip.x - u.x * ARROW, y: tip.y - u.y * ARROW };
  const head = [tip, { x: back.x - u.y * ARROW_HALF, y: back.y + u.x * ARROW_HALF }, { x: back.x + u.y * ARROW_HALF, y: back.y - u.x * ARROW_HALF }];
  return { back, head: head.map(pt => `${pt.x},${pt.y}`).join(' ') };
}
export const DOUBT = 'على خلاف';
export const DOUBT_DASH = '6 5';
export const DoubtKey = ({ palette }: { palette: Palette }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
    <Svg width={22} height={4}><Line x1={0} y1={2} x2={22} y2={2} stroke={palette.muted} strokeWidth={2} strokeDasharray={DOUBT_DASH} /></Svg>
    <Text style={{ color: palette.muted, fontSize: 13 }}>{DOUBT}</Text>
  </View>
);

const firstName = (node: GraphNode) => personName(node).split(/\s+بنت?\s+/u)[0];

type Place = { x: number; y: number; w: number; h: number };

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
  const across = steps.some(step => depth.get(step.from) === depth.get(step.to)
    && rows.get(depth.get(step.from)!)!.some(node => node !== step.from && node !== step.to && (xs.get(node)!.x - xs.get(step.from)!.x) * (xs.get(node)!.x - xs.get(step.to)!.x) < 0));
  const fits = !apart && !across && [...xs.values()].every(at => at.w >= READABLE_W);
  const pairs = steps.map(step => ({ a: step.from, b: step.to }));
  const { at, relaxed } = arrange(nodes, pairs, place, fits, { w: LOOSE_W, h: NODE_H, width, link: LINK });
  if (relaxed) {
    const loose = new Map<string, Place>(nodes.map(node => [node, { ...at.get(node)!, w: LOOSE_W, h: Math.max(NODE_H, tall(node)) }]));
    return { place: loose, height: Math.max(...[...loose.values()].map(p => p.y + p.h / 2)) + 8, fanned: () => false };
  }
  return { place, height: top.get(lastRow)! + half(lastRow) + 8, fanned: (step: Step) => depth.get(step.from) !== depth.get(step.to) && crowded.has(Math.min(depth.get(step.from)!, depth.get(step.to)!)) };
}

export default function TiesChain({ nodes, steps, first, picked, width, palette, inCard = false, focus = [], onFocus }: {
  nodes: readonly string[]; steps: readonly Step[]; first: string; picked: readonly string[]; width: number; palette: Palette;
  inCard?: boolean; focus?: readonly string[]; onFocus?: (focus: string[]) => void;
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
  const { place, height, fanned } = useMemo(() => layout(nodes, steps, first, width, slug => tall[slug] ?? NODE_H), [nodes, steps, first, width, tall]);
  const ground = inCard ? palette.card : palette.paper;
  const lines = steps.map(step => {
    const { word, doubt, who, of } = tieName(GRAPH, step);
    const note = step.link.disputed ? '' : doubt;
    const p = place.get(who)!;
    const q = place.get(of)!;
    const a = edge(p, q, p.w / 2, p.h / 2);
    const tip = edge(q, p, q.w / 2, q.h / 2);
    const long = Math.hypot(tip.x - a.x, tip.y - a.y) || 1;
    const u = { x: (tip.x - a.x) / long, y: (tip.y - a.y) / long };
    return { step, word, doubt: note, who, p, q, a, tip, u, color: kindColor(palette, step.kind) };
  }).reduce<{ step: Step; word: string; doubt: string; who: string; p: Place; q: Place; a: { x: number; y: number }; tip: { x: number; y: number }; u: { x: number; y: number }; color: string }[]>((kept, line) => {
    const same = kept.find(other => [other.step.from, other.step.to].sort().join('|') === [line.step.from, line.step.to].sort().join('|'));
    if (same) same.word = `${same.word} · ${line.who === same.who ? line.word : tieName(GRAPH, turned(GRAPH, line.step)).word}`;
    else kept.push(line);
    return kept;
  }, []);
  return (
    <View style={{ width, height, alignSelf: 'center' }}>
      {onFocus && focus.length > 0 && (
        <View style={{ position: 'absolute', left: 0, top: 0 }}>
          <Pickable picked={false} onPick={() => onFocus([])} label="أظهر الصلات كلها"><View style={{ width, height }} /></Pickable>
        </View>
      )}
      <Svg width={width} height={height} style={{ position: 'absolute' }} pointerEvents="none">
        {lines.map(({ step, a, tip, u, color }) => {
          const { back, head } = arrowHead(tip, u);
          return [
            <Line key={`${step.from}>${step.to}`} x1={a.x} y1={a.y} x2={back.x} y2={back.y} stroke={color} strokeWidth={2} strokeOpacity={lit(step) ? 1 : DIM} strokeDasharray={step.link.disputed ? DOUBT_DASH : undefined} />,
            <Polygon key={`${step.from}>${step.to}^`} points={head} fill={color} fillOpacity={lit(step) ? 1 : DIM} />,
          ];
        })}
      </Svg>
      {lines.map(({ step, word, doubt, p, q, a, tip, color }, i) => {
        const said = steps.filter(other => [other.from, other.to].sort().join('|') === [step.from, step.to].sort().join('|')).map(other => stepClause(GRAPH, other, firstName)).join('، و');
        const high = doubt ? 2 * LABEL_H : LABEL_H;
        const text = { textAlign: 'center' as const, color, fontSize: 13, lineHeight: LABEL_H };
        const words = (
          <>
            <Text numberOfLines={1} style={text}>{word}</Text>
            {doubt !== '' && <Text numberOfLines={1} style={{ ...text, color: palette.muted }}>{doubt}</Text>}
          </>
        );
        const label = (box: { left: number; top: number; width: number }) => (
          <View key={`l${step.from}>${step.to}`} accessible={!onFocus} accessibilityLabel={onFocus ? undefined : said}
            style={{ position: 'absolute', ...box, height: high, backgroundColor: ground, opacity: lit(step) ? 1 : DIM }}>
            {onFocus
              ? <Pickable picked={focus.length === 2 && lit(step)} onPick={() => toggle([step.from, step.to])} label={said}><View style={{ width: box.width }}>{words}</View></Pickable>
              : words}
          </View>
        );
        if (fanned(step)) {
          const lower = p.y > q.y ? p : q;
          const clear = lower === q ? ARROW + 2 : 2;
          return label({ left: lower.x - lower.w / 2, top: lower.y - lower.h / 2 - clear - high, width: lower.w });
        }
        const mid = { x: (a.x + tip.x) / 2, y: (a.y + tip.y) / 2 };
        const room = Math.min(LABEL_W, ...lines.filter((_, j) => j !== i).map(other => {
          const m = { x: (other.a.x + other.tip.x) / 2, y: (other.a.y + other.tip.y) / 2 };
          return Math.abs(m.y - mid.y) < LABEL_H ? Math.abs(m.x - mid.x) - 6 : Infinity;
        }));
        return label({ left: Math.max(0, Math.min(width - room, mid.x - room / 2)), top: mid.y - high / 2, width: room });
      })}
      {nodes.map(slug => {
        const node = GRAPH.nodes.get(slug)!;
        const at = place.get(slug)!;
        const open = onFocus ? () => toggle([slug]) : node.inApp && linked ? () => goTo({ pathname: '/ties', params: { slug } }) : () => setShown(sentenceOf(slug));
        return (
          <View key={slug} onLayout={e => { const h = Math.round(e.nativeEvent.layout.height); if (h !== at.h && (h > NODE_H || tall[slug])) setTall(t => ({ ...t, [slug]: h })); }}
            style={{ position: 'absolute', left: at.x - at.w / 2, top: at.y - at.h / 2, width: at.w, minHeight: NODE_H, justifyContent: 'center', alignItems: inCard ? 'center' : 'stretch', opacity: focus.length && !focus.includes(slug) && !steps.some(step => lit(step) && (step.from === slug || step.to === slug)) ? DIM : 1 }}>
            {inCard
              ? <Chip label={personName(node)} on={false} role="button" onPress={open} palette={palette} />
              : (
                <Card palette={palette} pad={[6, 8]} picked={picked.includes(slug)} accessibilityRole={node.inApp && linked ? 'link' : 'button'} accessibilityLabel={personName(node)} onPress={open}>
                  <Text numberOfLines={2} style={{ color: palette.ink, fontSize: 14, textAlign: 'center' }}>{personName(node)}</Text>
                </Card>
              )}
          </View>
        );
      })}
      <TieSheet tie={shown} onClose={() => setShown(undefined)} palette={palette} />
    </View>
  );
}
