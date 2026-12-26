import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ChevronDown, ChevronUp, Network, Plus, TextAlignEnd } from 'lucide-react-native';
import { plainSpelling } from '@shared/quran/searchText';
import { FadeEdge } from '@/ui/FadeCut';
import { addedFacts, chainOf, foldTop, lineOf, meetingOf, nasabNote, nasabTree, type NasabNode } from '@shared/tarajimLine';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { Text } from '@/ui/Text';
import Card, { CARD_FADE, CardWithRow, useInsideCard } from '@/ui/Card';
import CardShare, { ShareHead } from '@/ui/CardShare';
import Tabs from '@/ui/Tabs';
import Button from '@/ui/Button';
import { StandardButton } from '@/ui/IconButton';
import TapRow from '@/ui/TapRow';
import { CARD, type Palette } from '@/lib/theme';
import { nameLine, nameTone } from '@/lib/palette';
import { openPerson } from '@/lib/ways';
import { findPerson, knownAs, allPeople, personName, PROPHET } from '@/lib/tarajim';
import { Credit } from '@/components/Credit';
import type { QuizSource } from '@shared/quiz/sources';
import { useLinked } from '@/lib/linksOff';
import { HoldTabSwipe } from '@/ui/TabSwipe';
import Animated from 'react-native-reanimated';
import { CutTop, GrownLine, GrownNode, PUSH, PushedDown, SWELL, type Growth } from '@/ui/TreeGrow';
import { useCount, useTurn } from '@/lib/hooks/useTurn';
import { LONGEST, riseOf, type Rise } from '@/lib/nasabRise';

const LINE = 1.5;
const MOST_BESIDE = 3;
const MIN_SCALE = 0.5;
const WAIT = 350;
const LENGTH = WAIT + LONGEST + PUSH + SWELL;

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
    <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 16 * scale, fontWeight: node.children.length > 1 ? '700' : '400', textAlign: 'center' }}>{shown}</Text>
    {own && <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 13 * scale, textAlign: 'center' }}>({own})</Text>}
  </>;
  const fill = { borderRadius: CARD.borderRadius, backgroundColor: nameTone(palette, slug ? 'nameTap' : 'nameRest'), alignItems: 'center' as const };
  if (!slug) return <View style={[fill, pad]}>{names}</View>;
  return (
    <View style={[fill, { flexDirection: stacked ? 'column' : 'row', paddingEnd: remove && !stacked ? 6 : 0 }]}>
      <TapRow role="link" label={[shown, own].filter(Boolean).join('، ')} disabled={!linked} onPress={() => openPerson(slug)} style={{ ...pad, paddingEnd: remove && !stacked ? 2 : pad.paddingHorizontal, minHeight: 0, flexDirection: 'column', alignItems: 'center' }}>{names}</TapRow>
      {remove && <StandardButton kind="close" label={`إزالة ${shown}`} onPress={() => remove(slug)} size="small" tone="ink" />}
    </View>
  );
}

type Growing = Growth & Rise & { meeting: NasabNode };
type Tree = { palette: Palette; linked: boolean; scale: number; growing?: Growing; remove?: Removing; stacked: boolean };

function Branch({ node, path, tree }: { node: NasabNode; path: string; tree: Tree }) {
  const { palette, scale, growing } = tree;
  const color = nameLine(palette);
  const reached = growing?.reached.get(node);
  const from = reached === undefined ? undefined : WAIT + reached;
  const stem = { width: LINE, height: 16 * scale, alignSelf: 'center' as const };
  const sons = node.children;
  const centre = (sons.length - 1) / 2;
  const line = (grows: 'up' | 'left' | 'right') => <GrownLine growth={growing} from={from} color={color} grows={grows} />;
  const box = <GrownNode growth={growing} from={from} first={sons.length === 0} meeting={node === growing?.meeting}>
    <Box node={node} palette={palette} linked={tree.linked} scale={scale} remove={tree.remove} stacked={tree.stacked} />
  </GrownNode>;
  if (sons.length === 0) return box;
  return (
    <PushedDown growth={growing} from={from} more={sons.length > 1 ? LINE + stem.height : 0} top={<>
      {box}
      <View style={{ ...stem, height: sons.length > 1 ? stem.height : 2 * stem.height + LINE }}>{line('up')}</View>
    </>}>
      {sons.length === 1 ? <Branch node={sons[0]} path={`${path}/${sons[0].key}`} tree={tree} /> : (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          {sons.map((child, i) => (
            <View key={child.key} style={{ alignItems: 'center', paddingHorizontal: 4 * scale }}>
              <View style={{ flexDirection: 'row', alignSelf: 'stretch', height: LINE, marginHorizontal: -4 * scale }}>
                <View style={{ flex: 1 }}>{i > 0 && line(i <= centre ? 'left' : 'right')}</View>
                <View style={{ flex: 1 }}>{i < sons.length - 1 && line(i < centre ? 'left' : 'right')}</View>
              </View>
              <View style={stem}>{line('up')}</View>
              <Branch node={child} path={`${path}/${child.key}`} tree={tree} />
            </View>
          ))}
        </View>
      )}
    </PushedDown>
  );
}

function Fitted({ tallest, palette, growth, children }: { tallest?: number; palette: Palette; growth?: Growth & { length: number }; children: (scale: number) => React.ReactNode }) {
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
          }}><CutTop growth={growth} from={WAIT} length={growth?.length ?? 0} hidden={cut ? natural.height * scale - tallest + CARD_FADE : 0}>{children(scale)}</CutTop></View>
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
  const tree = (scale: number, root: NasabNode, own: boolean): Tree => { const rise = rises.get(root); return { palette, linked, scale, remove: own ? onRemove : undefined, stacked: lines.length > MOST_BESIDE, growing: own && rise ? { at, turn, ...rise } : undefined }; };
  const bodyText = { color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' as const };
  const bodyOf = (own: boolean) => <>
    {drawing ? roots.map((root, r) => {
      const { above, start } = lines.length > 1 ? foldTop(root) : { above: [], start: root };
      const whole = opened.includes(root.key);
      const top = whole ? root : start;
      const id = `${r}:${root.key}`;
      return (
        <Animated.View key={`${slugs.join(',')}|${id}`} ref={own && r === 0 ? box : undefined} collapsable={false}><Fitted tallest={tallest} palette={palette} growth={own && rises.has(root) ? { at, turn, length: rises.get(root)!.length } : undefined}>{scale => (
          <View style={{ alignItems: 'center' }}>
            {above.length > 0 && <GrownNode growth={rises.has(root) ? { at, turn } : undefined} from={own ? WAIT + (rises.get(root)?.length ?? 0) : undefined}><View style={{ alignItems: 'center' }}>
              {own ? <Button pill iconFirst Icon={whole ? ChevronDown : ChevronUp} label={whole ? 'أخفِ بقية النسب' : 'أظهر بقية النسب'} onPress={() => setOpened(whole ? opened.filter(key => key !== root.key) : [...opened, root.key])} />
                : !whole && <Text style={{ color: palette.muted, fontSize: 16 * scale, textAlign: 'center' }}>…</Text>}
              {!whole && <View style={{ width: LINE, height: 16 * scale, backgroundColor: nameLine(palette) }} />}
            </View></GrownNode>}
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
