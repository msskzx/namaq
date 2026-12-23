import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { FadeEdge } from '@/ui/FadeCut';
import { chainOf, foldTop, lineOf, meetingOf, NASAB_NOTE, nasabTree, type NasabNode } from '@shared/tarajimLine';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { Text } from '@/ui/Text';
import Card, { CARD_FADE, CardWithRow, useInsideCard } from '@/ui/Card';
import CardShare, { ShareHead } from '@/ui/CardShare';
import Tabs from '@/ui/Tabs';
import { type Palette } from '@/lib/theme';
import { openPerson } from '@/lib/ways';
import { findPerson, knownAs, allPeople, personName, PROPHET } from '@/lib/tarajim';
import { Credit } from '@/components/Credit';
import type { QuizSource } from '@shared/quiz/sources';
import { useLinked } from '@/lib/linksOff';
import { HoldTabSwipe } from '@/ui/TabSwipe';

const LINE = 1.5;
const MIN_SCALE = 0.5;

function Box({ node, palette, linked, scale }: { node: NasabNode; palette: Palette; linked: boolean; scale: number }) {
  const slug = node.people[0];
  const name = node.name + (slug === PROPHET ? ' ﷺ' : '');
  const known = slug ? knownAs(slug) : undefined;
  const color = palette.ink;
  return (
    <Card palette={palette} node pad={[6 * scale, 12 * scale]} picked={!!slug} accessibilityRole={slug && linked ? 'link' : undefined} accessibilityLabel={slug ? [name, known].filter(Boolean).join('، ') : undefined}
      onPress={slug && linked ? () => openPerson(slug) : undefined}>
      <Text numberOfLines={1} style={{ color, fontSize: 16 * scale, textAlign: 'center' }}>{name}</Text>
      {known && <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13 * scale, textAlign: 'center' }}>({known})</Text>}
    </Card>
  );
}

type Tree = { palette: Palette; linked: boolean; scale: number };

function Branch({ node, path, tree }: { node: NasabNode; path: string; tree: Tree }) {
  const { palette, scale } = tree;
  const stem = { width: LINE, height: 16 * scale, backgroundColor: palette.muted, alignSelf: 'center' as const };
  const run = [node];
  while (run[run.length - 1].children.length === 1) run.push(run[run.length - 1].children[0]);
  const last = run[run.length - 1];
  const at = (i: number) => [path, ...run.slice(1, i + 1).map(n => n.key)].join('/');
  return (
    <View style={{ alignItems: 'center' }}>
      {run.map((father, i) => (
        <View key={`${i}:${father.key}`} style={{ alignItems: 'center' }}>
          <Box node={father} palette={palette} linked={tree.linked} scale={scale} />
          {father.children.length > 0 && <View style={stem} />}
          {father.children.length === 1 && <View style={{ ...stem, height: stem.height + LINE }} />}
        </View>
      ))}
      {last.children.length > 1 && (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          {last.children.map((child, i) => (
            <View key={child.key} style={{ alignItems: 'center', paddingHorizontal: 4 * scale }}>
              <View style={{ flexDirection: 'row', alignSelf: 'stretch', height: LINE, marginHorizontal: -4 * scale }}>
                <View style={{ flex: 1, backgroundColor: i === 0 ? 'transparent' : palette.muted }} />
                <View style={{ flex: 1, backgroundColor: i === last.children.length - 1 ? 'transparent' : palette.muted }} />
              </View>
              <View style={stem} />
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

export function NasabTree({ slugs, palette, meetings: showMeetings = true, linked: asked, text: withText = true, start = 'drawing', inCard = false, tallest, credit }: { slugs: string[]; palette: Palette; meetings?: boolean;
  inCard?: boolean;
  tallest?: number;
  credit?: QuizSource[];
  linked?: boolean;
  text?: boolean;
  start?: DrawingOrText }) {
  const linked = useLinked(asked);
  const [picked, setShown] = useState<DrawingOrText>(start);
  const single = slugs.length < 2;
  const shown: DrawingOrText = single ? 'text' : picked;
  const [opened, setOpened] = useState<string[]>([]);
  const inside = useInsideCard();
  const lines = useMemo(() => slugs.filter(s => findPerson(s)).map(s => ({ slug: s, line: lineOf(findPerson(s)!, allPeople()) })), [slugs]);
  const roots = useMemo(() => nasabTree(lines), [lines]);
  if (lines.length === 0) return null;
  const meetings = showMeetings ? lines.slice(1).map(other => {
    const first = lines[0];
    const at = meetingOf(first.line, other.line);
    return { a: first, b: other, at };
  }) : [];
  const chain = (slug: string, line: Parameters<typeof chainOf>[1], to: number) => chainOf(findPerson(slug)!, line, to);
  const sources = [...new Set(lines.flatMap(({ line }) => line.map(n => n.from)))].map(s => findPerson(s)?.fullName).filter(f => !!f);
  const tree = (scale: number): Tree => ({ palette, linked, scale });
  const bodyText = { color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' as const };
  const body = <>
    {shown === 'drawing' || (!withText && !single) ? roots.map((root, r) => {
      const { above, start: top } = lines.length > 1 && !opened.includes(root.key) ? foldTop(root) : { above: [], start: root };
      const id = `${r}:${root.key}`;
      return (
        <Fitted key={`${slugs.join(',')}|${id}`} tallest={tallest} palette={palette}>{scale => (
          <View style={{ alignItems: 'center' }}>
            {above.length > 0 && <>
              <Card palette={palette} node pad={[6 * scale, 12 * scale]} accessibilityRole="button" accessibilityLabel={`أظهر الآباء فوق ${top.name}: ${above.length}`}
                onPress={() => setOpened([...opened, root.key])}>
                <Text style={{ color: palette.muted, fontSize: 16 * scale, textAlign: 'center' }}>…</Text>
              </Card>
              <View style={{ width: LINE, height: 16 * scale, backgroundColor: palette.muted }} />
            </>}
            <Branch node={top} path={id} tree={tree(scale)} />
          </View>
        )}</Fitted>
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
    {!inCard && <Credit facts={sources} first={credit} note={NASAB_NOTE} palette={palette} />}
  </>;
  return <>
    {withText && !single && <Tabs palette={palette} label="كيف يُعرض النسب" value={shown} onChange={setShown} options={DRAWING_OR_TEXT} fill />}
    {inside ? body : (
      <CardWithRow uncapped="home" palette={palette} gap={10} bleed={shown === 'drawing' || (!withText && !single)} row={
        <CardShare label="شارك النسب" head={<ShareHead title={slugs.map(slug => personName(findPerson(slug)!)).join(' و')} sub="النسب" palette={palette} />} palette={palette} gap={10}>{body}</CardShare>}>
        {body}
      </CardWithRow>
    )}
  </>;
}
