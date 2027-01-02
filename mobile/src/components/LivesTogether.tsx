import { useMemo, useState } from 'react';
import { PixelRatio, View } from 'react-native';
import { ChevronDown, ChevronLeft, ChevronUp, Plus } from 'lucide-react-native';
import { lifeLabel, lifeStop, yearsTogether, type LifeItem, type SharedItem } from '@shared/events/lifeTimeline';
import { rulerMarks, type RulerStop } from '@shared/battles/atlas';
import { counted } from '@shared/quran/arabicNumber';
import { CHAPTER_BATTLE } from '@shared/stories/chapterBattles';
import { personSeal } from '@shared/titleSeals';
import { byChapter, inSiraOrder, itemChapter, personLife, wholeLife } from '@/lib/life';
import { finishStep } from '@/lib/guides';
import { storyChapterOf } from '@/lib/stories';
import { findPerson, ofName, personName } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { DOUBT } from '@/lib/tieColours';
import { battleWay, chapterWay, openPerson, storyWay } from '@/lib/ways';
import Card from '@/ui/Card';
import IconButton, { StandardButton } from '@/ui/IconButton';
import PictureCard from '@/ui/PictureCard';
import SizeEase from '@/ui/SizeEase';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import TitleSeal from '@/ui/TitleSeal';
import { GuideDot } from './HubGuide';
import YearRuler, { stopTitle } from './battles/YearRuler';
import { openItem } from './LifeTimeline';
import ChapterScene from './stories/ChapterScene';

type Show = (item: LifeItem) => void;

const HEAD_SEAL = 84;
const CLOSE_OUT = HEAD_SEAL / 2 + 18;
const ROW_SEAL = 40;
const SHARED_SHAPE = 2.6;
const OWN_SHAPE = 3.4;
const NAMES_LINE = 25;
const RINGS_NOTE = 'الحلقات على كل بطاقة لمن ذُكر فيها.';
const NAME = { fontSize: 17, lineHeight: 26, textAlign: 'right' } as const;

const nameOf = (slug: string) => personName(findPerson(slug)!);
const doubted = (words: string, disputed = false) => (disputed ? `${words} (${DOUBT})` : words);

function Seal({ slug, size, ground, palette }: { slug: string; size: number; ground?: string; palette: Palette }) {
  const { seal } = personSeal(findPerson(slug)!);
  return <TitleSeal written={seal.written} size={size} ground={ground} palette={palette} />;
}

function Rings({ slugs, palette }: { slugs: readonly string[]; palette: Palette }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', bottom: 8, left: 10, right: 10, flexDirection: 'row', gap: 6 }}>
      {slugs.map(slug => <Seal key={slug} slug={slug} size={ROW_SEAL} ground={palette.card} palette={palette} />)}
    </View>
  );
}

const UNDER_NAME = 48;

export function LifePeople({ slugs, point, onAdd, onRemove, palette }: { slugs: readonly string[]; point?: string; onAdd?: () => void; onRemove?: (slug: string) => void; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', rowGap: 12 }}>
      {slugs.map(slug => (
        <View key={slug} style={{ flexGrow: 1, flexBasis: '28%' }}>
          <TapRow role="link" label={`افتح ترجمة ${ofName(findPerson(slug)!)}`} onPress={() => openPerson(slug)}
            style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 4, paddingHorizontal: 4 }}>
            <Seal slug={slug} size={HEAD_SEAL} palette={palette} />
            <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'center' }}>{nameOf(slug)}</Text>
          </TapRow>
          {onRemove && <View style={{ position: 'absolute', top: 0, start: '50%', marginStart: -CLOSE_OUT }}>
            <StandardButton kind="close" size="small" label={`إزالة ${nameOf(slug)}`} onPress={() => onRemove(slug)} />
            {point === slug && <GuideDot step="life" at="under" drop={10} clear={UNDER_NAME} bubble />}
          </View>}
        </View>
      ))}
      {onAdd && <View><IconButton name="أضف" Icon={Plus} onPress={onAdd} />{point === 'add' && <GuideDot step="life" at="under" bubble />}</View>}
    </View>
  );
}

function aboutPeople({ who, disputedBy }: SharedItem, slugs: readonly string[]) {
  if (slugs.length === 1) return disputedBy.length ? DOUBT : '';
  const named = who.length < slugs.length ? who : disputedBy;
  return named.map(at => doubted(nameOf(slugs[at]), disputedBy.includes(at))).join('، ');
}

function ItemRow({ item, line, first = false, show, palette }: { item: LifeItem; line?: string; first?: boolean; show: Show; palette: Palette }) {
  return (
    <TapRow role={item.open ? 'link' : 'button'} onPress={() => openItem(item, show)} onLongPress={() => show(item)}
      style={{ alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: first ? 0 : 1, borderColor: `${palette.rule}60` }}>
      <View style={{ flex: 1 }}>
        <Text style={{ ...NAME, color: palette.ink }}>{lifeLabel(item)}</Text>
        {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </TapRow>
  );
}

const itemWay = ({ to, slug }: NonNullable<LifeItem['open']>) => (to === 'battle' ? battleWay(slug) : storyWay(slug));

function ChapterGroup({ chapter, items, slugs, show, palette }: { chapter: string; items: SharedItem[]; slugs: readonly string[]; show: Show; palette: Palette }) {
  const named = items.length === 1 ? items[0] : items.find(({ item }) => item.name === chapter);
  const rows = items.filter(each => each !== named);
  const battle = CHAPTER_BATTLE[chapter];
  const mentioned = slugs.filter((_, at) => items.some(({ who }) => who.includes(at)));
  return (
    <PictureCard way={named?.item.open ? itemWay(named.item.open) : battle ? battleWay(battle) : chapterWay(storyChapterOf(chapter)!)} picture={<><ChapterScene chapter={chapter} />{slugs.length > 1 && <Rings slugs={mentioned} palette={palette} />}</>}
      label={named ? lifeLabel(named.item) : chapter} line={named && aboutPeople(named, slugs)} onHold={named && (() => show(named.item))} palette={palette} width="100%" shape={SHARED_SHAPE} fill={false}>
      {rows.length > 0 && rows.map(each => <ItemRow key={each.item.key} item={each.item} line={aboutPeople(each, slugs)} show={show} palette={palette} />)}
    </PictureCard>
  );
}

function Shared({ shared, slugs, show, palette }: { shared: SharedItem[]; slugs: readonly string[]; show: Show; palette: Palette }) {
  const groups = byChapter(shared);
  return (
    <View style={{ gap: 10 }}>
      {groups.map(({ chapter, items }) => chapter
        ? <ChapterGroup key={chapter} chapter={chapter} items={items} slugs={slugs} show={show} palette={palette} />
        : (
          <Card tile key={items[0].item.key} palette={palette} pad={0}>
            <ItemRow first item={items[0].item} line={aboutPeople(items[0], slugs)} show={show} palette={palette} />
          </Card>
        ))}
    </View>
  );
}

function OwnItems({ slug, items, show, palette }: { slug: string; items: LifeItem[]; show: Show; palette: Palette }) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  const only = items.length === 1 ? items[0] : undefined;
  const pictured = items.find(itemChapter) ?? items[0];
  const eventsCount = counted(items.length, ['حدث', 'حدثان', 'أحداث', 'حدثًا']);
  const names = [pictured, ...items.filter(item => item !== pictured)].map(item => doubted(lifeLabel(item), item.disputed));
  const title = `من حياة ${ofName(findPerson(slug)!)}`;
  const Arrow = only ? ChevronLeft : open ? ChevronUp : ChevronDown;
  return (
    <Card tile palette={palette} pad={0} clip>
      <TapRow onPress={() => (only ? openItem(only, show) : setOpen(was => !was))} onLongPress={only && (() => show(only))} role={only?.open ? 'link' : 'button'} expanded={only ? undefined : open}
        label={`${title}: ${only ? names[0] : eventsCount}`} style={{ flexDirection: 'column' }}>
        <View style={{ width: '100%', aspectRatio: OWN_SHAPE }}>
          <ChapterScene chapter={itemChapter(pictured)} />
          <Rings slugs={[slug]} palette={palette} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
            {open ? null : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden', maxHeight: only ? undefined : NAMES_LINE * PixelRatio.getFontScale() }}>
                {names.map((name, i) => <Text key={i} style={{ color: palette.muted, fontSize: 15, lineHeight: NAMES_LINE, textAlign: 'right' }}>{i ? `، ${name}` : name}</Text>)}
              </View>
            )}
          </View>
          {only ? null : <Text style={{ color: palette.muted, fontSize: 14 }}>{eventsCount}</Text>}
          <Arrow size={18} color={palette.muted} />
        </View>
      </TapRow>
      {only ? null : <SizeEase>{open && <View>{items.map(item => <ItemRow key={item.key} item={item} line={item.disputed && DOUBT} show={show} palette={palette} />)}</View>}</SizeEase>}
    </Card>
  );
}

const lifeAsShared = (items: LifeItem[]): SharedItem[] => items.map(({ disputed, ...item }) => ({ item, who: [0], disputedBy: disputed ? [0] : [] }));

function useYears(slugs: readonly string[]) {
  const alone = slugs.length === 1;
  return useMemo(() => yearsTogether(slugs.map(slug => (alone ? wholeLife : personLife)(findPerson(slug)!))).map(({ shared, own, ...place }) => ({
    ...place, stop: lifeStop({ ...place, items: [] }),
    shared: inSiraOrder(alone ? lifeAsShared(own[0]) : shared, ({ item }) => item), own: alone ? [] : own.map(items => inSiraOrder(items, item => item)),
  })), [slugs, alone]);
}

const firstShared = (years: ReturnType<typeof useYears>) => years.find(({ shared }) => shared.length > 0) ?? years[0];

const YearTitle = ({ stop, palette }: { stop: RulerStop; palette: Palette }) => (
  <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 19, fontWeight: '700', textAlign: 'right' }}>{stopTitle(stop)}</Text>
);

export function LivesGlance({ slugs, show, palette }: { slugs: readonly string[]; show: Show; palette: Palette }) {
  const year = firstShared(useYears(slugs));
  return (
    <View style={{ gap: 14 }}>
      <LifePeople slugs={slugs} palette={palette} />
      {year && year.shared.length > 0 && <View style={{ gap: 10 }}>
        <YearTitle stop={year.stop} palette={palette} />
        <Shared shared={year.shared} slugs={slugs} show={show} palette={palette} />
      </View>}
    </View>
  );
}

export default function LivesTogether({ slugs, point = false, show, palette }: { slugs: readonly string[]; point?: boolean; show: Show; palette: Palette }) {
  const years = useYears(slugs);
  const marks = useMemo(() => rulerMarks(years.map(({ stop }) => stop)), [years]);
  const [pick, setPick] = useState<RulerStop | undefined>();
  const year = years.find(({ stop }) => stop === pick) ?? firstShared(years);
  if (!year) return null;
  return (
    <>
      <View><YearRuler marks={marks} picked={year.stop} onPick={stop => { setPick(stop); if (slugs.length > 1) finishStep('life'); }} palette={palette} />{point && <GuideDot step="life" at="under" drop={12} bubble />}</View>
      <View key={year.key} style={{ gap: 10 }}>
        <YearTitle stop={year.stop} palette={palette} />
        {slugs.length === 1 ? null : <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{RINGS_NOTE}</Text>}
        {year.shared.length > 0 && <Shared shared={year.shared} slugs={slugs} show={show} palette={palette} />}
        {year.own.map((items, who) => <OwnItems key={slugs[who]} slug={slugs[who]} items={items} show={show} palette={palette} />)}
      </View>
    </>
  );
}
