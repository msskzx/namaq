import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Network, Plus, TextAlignEnd } from 'lucide-react-native';
import { plainSpelling } from '@shared/quran/searchText';
import { FadeEdge } from '@/ui/FadeCut';
import { addedFacts, chainOf, foldTop, lineOf, meetingOf, nasabNote, nasabTree, type NasabNode } from '@shared/tarajimLine';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { Text } from '@/ui/Text';
import Card, { CARD_FADE, CardWithRow, useInsideCard } from '@/ui/Card';
import CardShare, { ShareHead } from '@/ui/CardShare';
import Tabs from '@/ui/Tabs';
import Button from '@/ui/Button';
import Chip from '@/ui/Chip';
import { StandardButton } from '@/ui/IconButton';
import TapRow from '@/ui/TapRow';
import { blend, CARD, type Palette } from '@/lib/theme';
import { openPerson } from '@/lib/ways';
import { findPerson, knownAs, allPeople, personName, PROPHET } from '@/lib/tarajim';
import { Credit } from '@/components/Credit';
import type { QuizSource } from '@shared/quiz/sources';
import { useLinked } from '@/lib/linksOff';
import { HoldTabSwipe } from '@/ui/TabSwipe';
import Animated from 'react-native-reanimated';
import LitEdge, { LitLine, type Light } from '@/ui/LitEdge';
import { useCount, useTurn } from '@/lib/hooks/useTurn';
import { LONGEST, riseOf, type Rise } from '@/lib/nasabRise';

const LINE = 1.5;
const SOFT = 0.22;
const MOST_BESIDE = 3;
const MIN_SCALE = 0.5;
const WAIT = 350;
const MEET = 360;
const LENGTH = WAIT + LONGEST + MEET;
const STEM = [0.3, 0.25] as const;
const BAR = [0.55, 0.25] as const;
const JOIN = [0.8, 0.2] as const;
const WHOLE = [0.3, 0.7] as const;

type Removing = (slug: string) => void;

function namesOf(node: NasabNode) {
  const slug = node.people[0];
  const known = slug ? knownAs(slug) : undefined;
  if (slug === PROPHET) return known ? { shown: known, own: `${node.name} ﷺ` } : { shown: `${node.name} ﷺ` };
  if (!known) return { shown: node.name };
  const [own, spoken] = [node.name, known].map(plainSpelling);
  return { shown: known, own: `${spoken} `.startsWith(`${own} `) ? undefined : node.name };
}

function Box({ node, palette, linked, scale, remove, stacked }: { stacked?: boolean; node: NasabNode; palette: Palette; linked: boolean; scale: number; remove?: Removing }) {
  const slug = node.people[0];
  const { shown, own } = namesOf(node);
  const pad = { paddingVertical: 6 * scale, paddingHorizontal: 12 * scale };
  const names = <>
    <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 16 * scale, textAlign: 'center' }}>{shown}</Text>
    {own && <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13 * scale, textAlign: 'center' }}>({own})</Text>}
  </>;
  if (!slug && node.children.length < 2) return <View style={{ ...pad, borderRadius: CARD.borderRadius, backgroundColor: blend(palette.ties.lineage, palette.paper, SOFT) }}>{names}</View>;
  const opens = slug && linked ? { accessibilityRole: 'link' as const, accessibilityLabel: [shown, own].filter(Boolean).join('، '), onPress: () => openPerson(slug) } : undefined;
  if (!slug || !remove) return <Card palette={palette} node pad={[pad.paddingVertical, pad.paddingHorizontal]} picked={!!slug} {...opens}>{names}</Card>;
  return (
    <Card palette={palette} node pad={0} picked style={{ flexDirection: stacked ? 'column' : 'row', alignItems: 'center', paddingEnd: stacked ? 0 : 6 }}>
      <TapRow role="link" label={opens?.accessibilityLabel} disabled={!opens} onPress={() => openPerson(slug)} style={{ ...pad, paddingEnd: stacked ? pad.paddingHorizontal : 2, minHeight: 0, flexDirection: 'column', alignItems: 'center' }}>{names}</TapRow>
      <StandardButton kind="close" label={`إزالة ${shown}`} onPress={() => remove(slug)} size="small" />
    </Card>
  );
}

type Lights = Light & Rise & { color: string; meeting: NasabNode };
type Tree = { palette: Palette; linked: boolean; scale: number; lights?: Lights; remove?: Removing; stacked: boolean };

function Lit({ lights, son, father, share: [from, length], grows = 'up' }: { lights?: Lights; son: NasabNode; father: NasabNode; share: readonly [number, number]; grows?: 'up' | 'left' | 'right' }) {
  const start = lights?.reached.get(son);
  const end = lights?.reached.get(father);
  if (!lights || start === undefined || end === undefined) return null;
  return <LitLine light={lights} from={WAIT + start + (end - start) * from} length={(end - start) * length} color={lights.color} grows={grows} />;
}

function Branch({ node, path, tree }: { node: NasabNode; path: string; tree: Tree }) {
  const { palette, scale, lights } = tree;
  const reached = (at: NasabNode) => { const when = lights?.reached.get(at); return when === undefined ? undefined : WAIT + when; };
  const stem = { width: LINE, height: 16 * scale, backgroundColor: palette.muted, alignSelf: 'center' as const };
  const run = [node];
  while (run[run.length - 1].children.length === 1) run.push(run[run.length - 1].children[0]);
  const last = run[run.length - 1];
  const centre = (last.children.length - 1) / 2;
  const first = (father: NasabNode) => father.children.reduce((a, b) => ((reached(b) ?? 0) < (reached(a) ?? 0) ? b : a));
  const at = (i: number) => [path, ...run.slice(1, i + 1).map(n => n.key)].join('/');
  return (
    <View style={{ alignItems: 'center' }}>
      {run.map((father, i) => (
        <View key={`${i}:${father.key}`} style={{ alignItems: 'center' }}>
          <LitEdge light={lights} from={father.people.length || father.children.length > 1 ? reached(father) : undefined} color={lights?.color ?? palette.muted} meeting={father === lights?.meeting}>
            <Box node={father} palette={palette} linked={tree.linked} scale={scale} remove={tree.remove} stacked={tree.stacked} />
          </LitEdge>
          {father.children.length === 1 && <View style={{ ...stem, height: 2 * stem.height + LINE }}><Lit lights={lights} son={father.children[0]} father={father} share={WHOLE} /></View>}
          {father.children.length > 1 && <View style={stem}><Lit lights={lights} son={first(father)} father={father} share={JOIN} /></View>}
        </View>
      ))}
      {last.children.length > 1 && (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          {last.children.map((child, i) => (
            <View key={child.key} style={{ alignItems: 'center', paddingHorizontal: 4 * scale }}>
              <View style={{ flexDirection: 'row', alignSelf: 'stretch', height: LINE, marginHorizontal: -4 * scale }}>
                <View style={{ flex: 1, backgroundColor: i === 0 ? 'transparent' : palette.muted }}>
                  {i > 0 && <Lit lights={lights} son={child} father={last} share={BAR} grows={i <= centre ? 'left' : 'right'} />}
                </View>
                <View style={{ flex: 1, backgroundColor: i === last.children.length - 1 ? 'transparent' : palette.muted }}>
                  {i < last.children.length - 1 && <Lit lights={lights} son={child} father={last} share={BAR} grows={i < centre ? 'left' : 'right'} />}
                </View>
              </View>
              <View style={stem}><Lit lights={lights} son={child} father={last} share={STEM} /></View>
              <Branch node={child} path={`${at(run.length - 1)}/${child.key}`} tree={tree} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function Fitted({ tallest, palette, children }: { tallest?: number; palette: Palette; children: (scale: number) => React.ReactNode }) {
  const [room, setRoom] = useState(0);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const scale = room && natural.width > room ? Math.max(MIN_SCALE, room / (natural.width * 1.02)) : 1;
  const cut = !!tallest && natural.height * scale > tallest;
  return (
    <View style={cut ? { height: tallest, overflow: 'hidden' } : undefined}>
      <HoldTabSwipe style={cut ? { position: 'absolute', left: 0, right: 0, bottom: 0 } : undefined}>
        <ScrollView horizontal onLayout={e => setRoom(e.nativeEvent.layout.width)} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
          <View onLayout={e => {
            const width = e.nativeEvent.layout.width / scale;
            const height = e.nativeEvent.layout.height / scale;
            if (width > natural.width * 1.02 || height > natural.height * 1.02) setNatural({ width: Math.max(width, natural.width), height: Math.max(height, natural.height) });
          }}>{children(scale)}</View>
        </ScrollView>
      </HoldTabSwipe>
      {cut && <FadeEdge side="top" height={CARD_FADE} palette={palette} />}
    </View>
  );
}

export function NasabTree({ slugs, palette, meetings: showMeetings = true, linked: asked, text: withText = true, start = 'drawing', inCard = false, tallest, credit, lit = inCard, onAdd, onRemove }: { slugs: string[]; palette: Palette; meetings?: boolean;
  inCard?: boolean;
  lit?: boolean;
  tallest?: number;
  credit?: QuizSource[];
  linked?: boolean;
  text?: boolean;
  start?: DrawingOrText;
  onAdd?: () => void;
  onRemove?: Removing }) {
  const linked = useLinked(asked);
  const [picked, setShown] = useState<DrawingOrText>(start);
  const single = slugs.length < 2;
  const shown: DrawingOrText = single ? 'text' : picked;
  const [opened, setOpened] = useState<string[]>([]);
  const inside = useInsideCard();
  const lines = useMemo(() => slugs.filter(s => findPerson(s)).map(s => ({ slug: s, line: lineOf(findPerson(s)!, allPeople()) })), [slugs]);
  const roots = useMemo(() => nasabTree(lines), [lines]);
  const rises = useMemo(() => new Map(lit && lines.length > 1 ? roots.map(root => [root, foldTop(root).start] as const).filter(([, meeting]) => meeting.children.length > 0).map(([root, meeting]) => [root, { ...riseOf(meeting), meeting }]) : []), [lit, lines, roots]);
  const drawing = shown === 'drawing' || (!withText && !single);
  const { box, at, turn } = useTurn(useCount(slugs.join()), LENGTH, { id: inCard ? `nasab ${slugs.join()}` : undefined, still: !rises.size });
  if (lines.length === 0) return null;
  const meetings = showMeetings ? lines.slice(1).map(other => {
    const first = lines[0];
    const at = meetingOf(first.line, other.line);
    return { a: first, b: other, at };
  }) : [];
  const chain = (slug: string, line: Parameters<typeof chainOf>[1], to: number) => chainOf(findPerson(slug)!, line, to);
  const names = lines.flatMap(({ line }) => line);
  const sources = [...[...new Set(names.map(n => n.from))].map(s => findPerson(s)?.fullName).filter(f => !!f), ...addedFacts(names)];
  const tree = (scale: number, root: NasabNode, own: boolean): Tree => { const rise = rises.get(root); return { palette, linked, scale, remove: own ? onRemove : undefined, stacked: lines.length > MOST_BESIDE, lights: rise && { at, turn, ...rise, color: palette.ties.lineage } }; };
  const bodyText = { color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' as const };
  const bodyOf = (own: boolean) => <>
    {drawing ? roots.map((root, r) => {
      const { above, start } = lines.length > 1 ? foldTop(root) : { above: [], start: root };
      const whole = opened.includes(root.key);
      const top = whole ? root : start;
      const id = `${r}:${root.key}`;
      return (
        <Animated.View key={`${slugs.join(',')}|${id}`} ref={own && r === 0 ? box : undefined} collapsable={false}><Fitted tallest={tallest} palette={palette}>{scale => (
          <View style={{ alignItems: 'center' }}>
            {above.length > 0 && <>
              {own ? <Chip soft on={false} palette={palette} label={whole ? 'أخفِ بقية النسب' : 'أظهر بقية النسب'} onPress={() => setOpened(whole ? opened.filter(key => key !== root.key) : [...opened, root.key])} />
                : !whole && <Text style={{ color: palette.muted, fontSize: 16 * scale, textAlign: 'center' }}>…</Text>}
              {!whole && <View style={{ width: LINE, height: 16 * scale, backgroundColor: palette.muted }} />}
            </>}
            <Branch node={top} path={id} tree={tree(scale, root, own)} />
          </View>
        )}</Fitted></Animated.View>
      );
    }) : meetings.length > 0 ? meetings.map(({ a, b, at }) => (
      <Card key={b.slug} palette={palette} gap={6}>
        {at ? <>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>يلتقيان في: {chain(a.slug, a.line.slice(at.a), 0)}</Text>
          <Text style={bodyText}>{chain(a.slug, a.line, at.a)}</Text>
          <Text style={bodyText}>{chain(b.slug, b.line, at.b)}</Text>
        </> : (
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>
            لا يلتقي {personName(findPerson(a.slug)!)} و{personName(findPerson(b.slug)!)} فيما نقلته التراجم المضافة من نسبيهما.
          </Text>
        )}
      </Card>
    )) : (
      inside ? lines.map(({ slug, line }) => <Text key={slug} style={bodyText}>{chain(slug, line, line.length - 1)}</Text>) : (
      <Card palette={palette} gap={10}>
        {lines.map(({ slug, line }) => <Text key={slug} style={bodyText}>{chain(slug, line, line.length - 1)}</Text>)}
      </Card>)
    )}
    {!inCard && <Credit facts={sources} first={credit} note={nasabNote(names)} palette={palette} />}
  </>;
  const body = bodyOf(true);
  return <>
    {inside && withText && !single && <Tabs palette={palette} label="كيف يُعرض النسب" value={shown} onChange={setShown} options={DRAWING_OR_TEXT} fill />}
    {inside ? body : (
      <CardWithRow uncapped="home" palette={palette} gap={10} bleed={drawing} row={<>
        {onAdd && <Button pill iconFirst label="أضف" Icon={Plus} onPress={onAdd} />}
        {withText && !single && <Button pill iconFirst label={drawing ? 'النص' : 'الرسم'} Icon={drawing ? TextAlignEnd : Network} onPress={() => setShown(drawing ? 'text' : 'drawing')} />}
        <CardShare label="شارك النسب" head={<ShareHead title={slugs.map(slug => personName(findPerson(slug)!)).join(' و')} sub="النسب" palette={palette} />} palette={palette} gap={10}>{bodyOf(false)}</CardShare>
      </>}>
        {body}
      </CardWithRow>
    )}
  </>;
}
