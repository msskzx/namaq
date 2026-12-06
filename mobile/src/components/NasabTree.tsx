import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { chainOf, foldTop, lineOf, meetingOf, NASAB_NOTE, nasabTree, type NasabNode } from '@shared/tarajimLine';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { Text } from '@/ui/Text';
import Card, { CardWithRow, useInsideCard } from '@/ui/Card';
import Tabs from '@/ui/Tabs';
import { type Palette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import { findPerson, knownAs, PEOPLE, personName, PROPHET } from '@/lib/tarajim';
import { Credit } from '@/components/Credit';
import { useLinked } from '@/lib/linksOff';

const LINE = 1.5;
const LIT_LINE = 2.5;
const MEET_EDGE = 2;

const meets = (node: NasabNode) => node.children.length > 1 || (node.people.length > 0 && node.children.length > 0);
const MIN_SCALE = 0.5;

function Box({ node, palette, linked, scale, meeting }: { node: NasabNode; palette: Palette; linked: boolean; scale: number; meeting: boolean }) {
  const slug = node.people[0];
  const name = node.name + (slug === PROPHET ? ' ﷺ' : '');
  const known = slug ? knownAs(slug) : undefined;
  const color = slug || meeting ? palette.accent : palette.ink;
  const label = [name, known, meeting ? 'ملتقى النسب' : undefined].filter(Boolean).join('، ');
  return (
    <Card palette={palette} node pad={[6 * scale, 12 * scale]} picked={!!slug} style={meeting ? { borderColor: palette.accent, borderWidth: MEET_EDGE } : undefined}
      accessibilityRole={slug && linked ? 'link' : undefined} accessibilityLabel={slug || meeting ? label : undefined}
      onPress={slug && linked ? () => goTo({ pathname: '/person', params: { slug } }) : undefined}>
      <Text numberOfLines={1} style={{ color, fontSize: 16 * scale, textAlign: 'center' }}>{name}</Text>
      {known && <Text numberOfLines={1} style={{ color, fontSize: 13 * scale, textAlign: 'center' }}>({known})</Text>}
    </Card>
  );
}

type Tree = { palette: Palette; linked: boolean; scale: number; marked: boolean };

function Branch({ node, path, tree, lit: litAbove = false }: { node: NasabNode; path: string; tree: Tree; lit?: boolean }) {
  const { palette, scale, marked } = tree;
  const stemOf = (lit: boolean) => ({ width: lit ? LIT_LINE : LINE, height: 16 * scale, backgroundColor: lit ? palette.accent : palette.muted, alignSelf: 'center' as const });
  const run = [node];
  while (run[run.length - 1].children.length === 1) run.push(run[run.length - 1].children[0]);
  const last = run[run.length - 1];
  const at = (i: number) => [path, ...run.slice(1, i + 1).map(n => n.key)].join('/');
  const litFrom = marked ? run.findIndex(meets) : -1;
  const litBelow = (i: number) => litAbove || (litFrom >= 0 && i >= litFrom);
  const lastLit = litBelow(run.length - 1);
  const bar = lastLit ? LIT_LINE : LINE;
  const barColor = lastLit ? palette.accent : palette.muted;
  return (
    <View style={{ alignItems: 'center' }}>
      {run.map((father, i) => (
        <View key={`${i}:${father.key}`} style={{ alignItems: 'center' }}>
          <Box node={father} palette={palette} linked={tree.linked} scale={scale} meeting={marked && meets(father)} />
          {father.children.length > 0 && <View style={stemOf(litBelow(i))} />}
          {father.children.length === 1 && <View style={{ ...stemOf(litBelow(i)), height: 16 * scale + bar }} />}
        </View>
      ))}
      {last.children.length > 1 && (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          {last.children.map((child, i) => (
            <View key={child.key} style={{ alignItems: 'center', paddingHorizontal: 4 * scale }}>
              <View style={{ flexDirection: 'row', alignSelf: 'stretch', height: bar, marginHorizontal: -4 * scale }}>
                <View style={{ flex: 1, backgroundColor: i === 0 ? 'transparent' : barColor }} />
                <View style={{ flex: 1, backgroundColor: i === last.children.length - 1 ? 'transparent' : barColor }} />
              </View>
              <View style={stemOf(lastLit)} />
              <Branch node={child} path={`${at(run.length - 1)}/${child.key}`} tree={tree} lit={lastLit} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function Fitted({ children }: { children: (scale: number) => React.ReactNode }) {
  const [room, setRoom] = useState(0);
  const [natural, setNatural] = useState(0);
  const scale = room && natural > room ? Math.max(MIN_SCALE, room / (natural * 1.02)) : 1;
  return (
    <ScrollView horizontal onLayout={e => setRoom(e.nativeEvent.layout.width)} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
      <View onLayout={e => {
        const full = e.nativeEvent.layout.width / scale;
        if (full > natural * 1.02) setNatural(full);
      }}>{children(scale)}</View>
    </ScrollView>
  );
}

export function NasabTree({ slugs, palette, meetings: showMeetings = true, linked: asked, text: withText = true, start = 'drawing', inCard = false }: { slugs: string[]; palette: Palette; meetings?: boolean;
  inCard?: boolean;
  linked?: boolean;
  text?: boolean;
  start?: DrawingOrText }) {
  const linked = useLinked(asked);
  const [picked, setShown] = useState<DrawingOrText>(start);
  const single = slugs.length < 2;
  const shown: DrawingOrText = single ? 'text' : picked;
  const [opened, setOpened] = useState<string[]>([]);
  const inside = useInsideCard();
  const lines = useMemo(() => slugs.filter(s => findPerson(s)).map(s => ({ slug: s, line: lineOf(findPerson(s)!, PEOPLE) })), [slugs]);
  const roots = useMemo(() => nasabTree(lines), [lines]);
  if (lines.length === 0) return null;
  const meetings = showMeetings ? lines.slice(1).map(other => {
    const first = lines[0];
    const at = meetingOf(first.line, other.line);
    return { a: first, b: other, at };
  }) : [];
  const chain = (slug: string, line: Parameters<typeof chainOf>[1], to: number) => chainOf(findPerson(slug)!, line, to);
  const sources = [...new Set(lines.flatMap(({ line }) => line.map(n => n.from)))].map(s => findPerson(s)?.fullName).filter(f => !!f);
  const tree = (scale: number): Tree => ({ palette, linked, scale, marked: lines.length > 1 });
  const bodyText = { color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' as const };
  const body = <>
    {shown === 'drawing' || (!withText && !single) ? roots.map((root, r) => {
      const { above, start: top } = lines.length > 1 && !opened.includes(root.key) ? foldTop(root) : { above: [], start: root };
      const id = `${r}:${root.key}`;
      return (
        <Fitted key={`${slugs.join(',')}|${id}`}>{scale => (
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
    {!inCard && <Credit facts={sources} note={NASAB_NOTE} palette={palette} />}
  </>;
  return <>
    {withText && !single && <Tabs palette={palette} label="كيف يُعرض النسب" value={shown} onChange={setShown} options={DRAWING_OR_TEXT} />}
    {inside ? body : <CardWithRow palette={palette} gap={10}>{body}</CardWithRow>}
  </>;
}
