import { inlineQuote } from '@shared/wholeWords';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { lifeCitations, readingCites, lifeFilters, lifeRail, lifeStop, lifeStrip, openLabel, stripLabels, lifeLabel, type LifeItem, type LifeKind } from '@shared/events/lifeTimeline';
import { rulerMarks, type RulerStop } from '@shared/battles/atlas';
import YearRuler, { stopTitle } from './battles/YearRuler';
import { Text } from '@/ui/Text';
import Svg, { Circle } from 'react-native-svg';
import TapRow from '@/ui/TapRow';
import OpenPart from '@/ui/OpenPart';
import { MIN_TAP } from '@/ui/tapSize';
import Card from '@/ui/Card';
import Chip from '@/ui/Chip';
import Sheet from '@/ui/Sheet';
import Button, { Row } from '@/ui/Button';
import ExternalLink from '@/ui/ExternalLink';
import { DOUBT } from '@/lib/tieColours';
import type { Palette } from '@/lib/theme';
import { openBattle, openStory } from '@/lib/ways';
import { useLinked } from '@/lib/linksOff';

export const lifeColor = (palette: Palette, kind: LifeKind) =>
  ({ ghazwah: palette.accent, sariyyah: palette.path, battle: palette.root, event: palette.muted, story: palette.green, own: palette.amber })[kind];

export const placeLabel = (place: { year?: number; before?: boolean }) => (place.before ? 'قبل الهجرة' : place.year !== undefined ? num(place.year) : 'بلا سنة');

export function openItem(item: LifeItem, show: (item: LifeItem) => void) {
  if (item.open?.to === 'battle') openBattle(item.open.slug);
  else if (item.open?.to === 'story') openStory(item.open.slug);
  else show(item);
}

const DOT = 9;
const LABEL_W = 22;

function Dot({ color, hollow = false }: { color: string; hollow?: boolean }) {
  return (
    <Svg width={DOT} height={DOT} style={{ opacity: hollow ? 0.6 : 1 }}>
      <Circle cx={DOT / 2} cy={DOT / 2} r={DOT / 2 - 0.75} fill={hollow ? 'none' : color} stroke={color} strokeWidth={1.5} />
    </Svg>
  );
}

function Frame({ inCard, palette, children }: { inCard: boolean; palette: Palette; children: React.ReactNode }) {
  return inCard ? <View style={{ paddingVertical: 4, paddingHorizontal: 18 }}>{children}</View> : <Card palette={palette} pad={[10, 18]}>{children}</Card>;
}

function Strip({ items, on, palette, inCard }: { items: LifeItem[]; on: (item: LifeItem) => boolean; palette: Palette; inCard: boolean }) {
  const [width, setWidth] = useState(0);
  const columns = lifeStrip(items);
  if (columns.length === 0) return null;
  const named = stripLabels(columns, width / (columns.length + (columns[0].before ? 1 : 0)), LABEL_W);
  return (
    <Frame inCard={inCard} palette={palette}>
      <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ flexDirection: 'row', alignItems: 'flex-end' }} accessible accessibilityLabel={`على سنوات الهجرة، من ${placeLabel(columns[0])} إلى ${placeLabel(columns[columns.length - 1])}`}>
        {columns.map(column => (
          <View key={column.key} style={{ flex: column.before ? 2 : 1, alignItems: 'center', gap: 3 }}>
            {column.items.slice().reverse().map(item => (
              <Dot key={item.key} color={on(item) ? lifeColor(palette, item.kind) : palette.muted} hollow={!on(item)} />
            ))}
            <Text style={{ width: 40, marginHorizontal: -20, flexShrink: 0, color: palette.muted, fontSize: 12, marginTop: 2, minHeight: 16, textAlign: 'center' }}>
              {named.has(column.key) ? (column.before ? 'قبل' : num(column.year!)) : ''}
            </Text>
          </View>
        ))}
      </View>
    </Frame>
  );
}

function Item({ item, palette, show, last, linked, marked }: { item: LifeItem; palette: Palette; show: (item: LifeItem) => void; last: boolean; linked: boolean; marked: boolean }) {
  const color = lifeColor(palette, item.kind);
  const body = <>
      <View style={{ width: 18, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, bottom: last ? '50%' : 0, width: 1.5, backgroundColor: palette.rule }} />
        <View style={{ marginTop: 17 }}><Dot color={color} /></View>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', paddingStart: 8 }}>
        <Text style={{ color: marked ? palette.green : item.kind === 'own' ? palette.muted : palette.ink, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>
          {lifeLabel(item)}
          {item.year !== undefined && item.year < 1 ? <Text style={{ color: palette.muted, fontSize: 13 }}>{`  ${num(-item.year)} قبل الهجرة`}</Text> : null}
          {item.note ? <Text style={{ color: palette.muted, fontSize: 13 }}>{`  ${item.note}`}</Text> : null}
          {item.disputed ? <Text style={{ color: palette.muted, fontSize: 13 }}>{`  (${DOUBT})`}</Text> : null}
          {item.others.length ? <Text style={{ color: palette.muted, fontSize: 13 }}>{'  وقيل غير ذلك'}</Text> : null}
        </Text>
      </View>
  </>;
  return linked
    ? <TapRow onPress={() => openItem(item, show)} onLongPress={() => show(item)} role={item.open ? 'link' : 'button'}>{body}</TapRow>
    : <View style={{ flexDirection: 'row', alignItems: 'stretch', minHeight: MIN_TAP }}>{body}</View>;
}

function Line({ items, palette, last }: { items: LifeItem[]; palette: Palette; last: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'stretch', minHeight: 36 }}>
      <View style={{ width: 18, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, bottom: last ? '50%' : 0, width: 1.5, backgroundColor: palette.rule }} />
        <View style={{ marginTop: 13 }}><Dot color={lifeColor(palette, items[0].kind)} /></View>
      </View>
      <Text style={{ flex: 1, paddingStart: 8, paddingVertical: 4, fontSize: 16, lineHeight: 26, textAlign: 'right', color: palette.ink }}>
        {items.map((item, i) => (
          <Text key={item.key} style={{ color: item.kind === 'own' ? palette.muted : palette.ink }}>{i > 0 ? ' · ' : ''}{lifeLabel(item)}</Text>
        ))}
      </Text>
    </View>
  );
}

export function LifeSheet({ item, onClose, palette }: { item?: LifeItem; onClose: () => void; palette: Palette }) {
  return (
    <Sheet open={!!item} onClose={onClose} palette={palette} title={item?.name}>
      {item && (
        <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }}>
          {item.contextual && <Text style={{ color: palette.muted, fontSize: 14 }}>تُفهم السنة من سياق الرواية.</Text>}
          {lifeCitations(item).map((ref, i) => (
            <View key={i} style={{ gap: 2 }}>
              <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>«{inlineQuote(ref.text)}»</Text>
              {ref.url ? <ExternalLink url={ref.url} color={palette.ink} size={13} style={{ textAlign: 'right' }}>{ref.cite}</ExternalLink>
                : <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{ref.cite}</Text>}
            </View>
          ))}
          {item.others.map((reading, i) => (
            <View key={`o${i}`} style={{ gap: 2 }}>
              <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>وفي سنتها قول آخر</Text>
              <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>«{inlineQuote(reading.text)}»</Text>
              {readingCites(reading).map(cite => <Text key={cite} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{cite}</Text>)}
            </View>
          ))}
          {item.open && <Row><Button label={openLabel(item)} onPress={() => { onClose(); openItem(item, () => undefined); }} /></Row>}
        </View>
      )}
    </Sheet>
  );
}

function LifeYears({ items, palette, linked, marked }: { items: LifeItem[]; palette: Palette; linked: boolean; marked?: string }) {
  const rail = useMemo(() => lifeRail(items), [items]);
  const marks = useMemo(() => rulerMarks(rail.map(lifeStop)), [rail]);
  const holding = rail.find(place => place.items.some(item => item.key === marked)) ?? rail[0];
  const [pick, setPick] = useState<{ stop: RulerStop; rail: typeof rail; marked?: string } | undefined>();
  const [shown, setShown] = useState<LifeItem | undefined>();
  const picked = pick && pick.rail === rail && pick.marked === marked ? pick.stop : lifeStop(holding);
  const place = rail.find(each => lifeStop(each) === picked) ?? holding;
  return (
    <View style={{ gap: 8 }}>
      <YearRuler marks={marks} picked={lifeStop(place)} onPick={stop => setPick({ stop, rail, marked })} palette={palette} />
      <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right', paddingTop: 4 }}>{stopTitle(lifeStop(place))}</Text>
      <View>
        {place.items.map((item, i) => <Item key={item.key} item={item} palette={palette} show={setShown} linked={linked} marked={item.key === marked}
          last={i === place.items.length - 1} />)}
      </View>
      <LifeSheet item={shown} onClose={() => setShown(undefined)} palette={palette} />
    </View>
  );
}

export default function LifeTimeline({ items, palette, inCard = false, compact = false, linked: asked, marked, onOpen, hint }: {
  items: LifeItem[]; palette: Palette;
  inCard?: boolean;
  compact?: boolean;
  linked?: boolean;
  marked?: string;
  onOpen?: () => void;
  hint?: string;
}) {
  const linked = useLinked(asked);
  const [filter, setFilter] = useState<number | undefined>();
  const filters = useMemo(() => lifeFilters(items), [items]);
  if (items.length === 0) return null;
  if (!compact) return <LifeYears items={items} palette={palette} linked={linked} marked={marked} />;
  const picked = filter === undefined ? undefined : filters[filter];
  const on = (item: LifeItem) => !picked || picked.kinds.includes(item.kind) || item.kind === 'own';
  const rail = lifeRail(items.filter(on));
  const strip = <Strip items={items} on={on} palette={palette} inCard={inCard} />;
  const rows = (
      <View>
        {rail.map((place, p) => (
          <View key={place.key} style={{ flexDirection: 'row' }}>
            <Text style={{ width: 52, color: place.year === undefined ? palette.muted : palette.ink, fontSize: 15, lineHeight: 20, paddingTop: 12, textAlign: 'center' }}>{placeLabel(place)}</Text>
            <View style={{ flex: 1 }}><Line items={place.items} palette={palette} last={p === rail.length - 1} /></View>
          </View>
        ))}
      </View>
  );
  return (
    <View style={{ gap: 12 }}>
      {onOpen ? <OpenPart onPress={onOpen} hint={hint ?? 'يفتح الترجمة'}>{strip}</OpenPart> : strip}
      {filters.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="الكل" on={filter === undefined} palette={palette} onPress={() => setFilter(undefined)} />
          {filters.map((f, i) => <Chip key={f.label} label={f.label} on={filter === i} palette={palette} onPress={() => setFilter(filter === i ? undefined : i)} />)}
        </View>
      )}
      {onOpen ? <OpenPart onPress={onOpen} hint={hint ?? 'يفتح الترجمة'}>{rows}</OpenPart> : rows}
    </View>
  );
}
