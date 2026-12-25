import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { ChevronDown, ChevronLeft, ChevronUp, Plus } from 'lucide-react-native';
import { lifeLabel, lifeStop, yearsTogether, type LifeItem, type SharedItem } from '@shared/events/lifeTimeline';
import { counted, num } from '@shared/quran/arabicNumber';
import { CHAPTER_BATTLE } from '@shared/stories/chapterBattles';
import { personSeal } from '@shared/titleSeals';
import { byChapter, personLife } from '@/lib/life';
import { storyChapterOf } from '@/lib/stories';
import { findPerson, ofName, personName } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { DOUBT } from '@/lib/tieColours';
import { battleWay, chapterWay, openPerson, storyWay } from '@/lib/ways';
import Card from '@/ui/Card';
import IconButton, { ICON_BUTTON, StandardButton } from '@/ui/IconButton';
import PictureCard from '@/ui/PictureCard';
import SizeEase from '@/ui/SizeEase';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import TitleSeal from '@/ui/TitleSeal';
import { stopTitle } from './battles/YearRuler';
import { openItem } from './LifeTimeline';
import ChapterScene from './stories/ChapterScene';

type Show = (item: LifeItem) => void;

const HEAD_SEAL = 84;
const CLOSE_OUT = HEAD_SEAL / 2 + 18;
const ROW_SEAL = 40;
const HALF = '48.5%';
const NAME = { fontSize: 17, lineHeight: 26, textAlign: 'right' } as const;

const nameOf = (slug: string) => personName(findPerson(slug)!);
const doubted = (words: string, disputed = false) => (disputed ? `${words} (${DOUBT})` : words);

function Seal({ slug, size, palette }: { slug: string; size: number; palette: Palette }) {
  const { seal } = personSeal(findPerson(slug)!);
  return seal ? <TitleSeal written={seal.written} size={size} palette={palette} /> : null;
}

export function LifePeople({ slugs, onAdd, onRemove, palette }: { slugs: readonly string[]; onAdd: () => void; onRemove: (slug: string) => void; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', rowGap: 12 }}>
      {slugs.map(slug => (
        <View key={slug} style={{ flexGrow: 1, flexBasis: '28%' }}>
          <TapRow role="link" label={`افتح ترجمة ${ofName(findPerson(slug)!)}`} onPress={() => openPerson(slug)}
            style={{ flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 4, paddingHorizontal: 4, paddingTop: personSeal(findPerson(slug)!).seal ? 0 : ICON_BUTTON.small.box }}>
            <Seal slug={slug} size={HEAD_SEAL} palette={palette} />
            <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'center' }}>{nameOf(slug)}</Text>
          </TapRow>
          {slugs.length > 1 && (
            <View style={{ position: 'absolute', top: 0, start: '50%', marginStart: -CLOSE_OUT }}>
              <StandardButton kind="close" size="small" label={`إزالة ${nameOf(slug)}`} onPress={() => onRemove(slug)} />
            </View>
          )}
        </View>
      ))}
      <IconButton name="أضف" Icon={Plus} onPress={onAdd} />
    </View>
  );
}

function aboutPeople({ who, disputedBy }: SharedItem, slugs: readonly string[]) {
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

function ChapterGroup({ chapter, items, wide, slugs, show, palette }: { chapter: string; items: SharedItem[]; wide: boolean; slugs: readonly string[]; show: Show; palette: Palette }) {
  const named = items.length === 1 ? items[0] : items.find(({ item }) => item.name === chapter);
  const rows = items.filter(each => each !== named);
  const battle = CHAPTER_BATTLE[chapter];
  return (
    <PictureCard way={named?.item.open ? itemWay(named.item.open) : battle ? battleWay(battle) : chapterWay(storyChapterOf(chapter)!)} picture={<ChapterScene chapter={chapter} />}
      label={named ? lifeLabel(named.item) : chapter} line={named && aboutPeople(named, slugs)} onHold={named && (() => show(named.item))} palette={palette} width={wide ? '100%' : HALF} fill={false}>
      {rows.length > 0 && rows.map(each => <ItemRow key={each.item.key} item={each.item} line={aboutPeople(each, slugs)} show={show} palette={palette} />)}
    </PictureCard>
  );
}

function Shared({ shared, slugs, show, palette }: { shared: SharedItem[]; slugs: readonly string[]; show: Show; palette: Palette }) {
  const groups = byChapter(shared);
  const pictured = groups.filter(group => group.chapter).length;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', rowGap: 10 }}>
      {groups.map(({ chapter, items }) => chapter
        ? <ChapterGroup key={chapter} chapter={chapter} items={items} wide={pictured === 1} slugs={slugs} show={show} palette={palette} />
        : (
          <Card tile key={items[0].item.key} palette={palette} pad={0} style={{ width: '100%' }}>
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
  const name = nameOf(slug);
  const sealed = !!personSeal(findPerson(slug)!).seal;
  const Arrow = only ? ChevronLeft : open ? ChevronUp : ChevronDown;
  const words = items.map(item => doubted(lifeLabel(item), item.disputed)).join('، ');
  return (
    <View>
      <TapRow role={only?.open ? 'link' : 'button'} expanded={only ? undefined : open} label={`${name}: ${only ? words : counted(items.length, ['حدث', 'حدثان', 'أحداث', 'حدثًا'])}`}
        onPress={() => (only ? openItem(only, show) : setOpen(was => !was))} onLongPress={only && (() => show(only))} style={{ alignItems: 'center', gap: 10, minHeight: 52 }}>
        <Seal slug={slug} size={ROW_SEAL} palette={palette} />
        <Text numberOfLines={only ? undefined : 1} style={{ ...NAME, flex: 1, fontSize: 16, color: palette.muted }}>
          {sealed && !open ? null : <Text style={{ color: palette.ink }}>{open ? name : `${name}  `}</Text>}
          {open ? null : words}
        </Text>
        {only ? null : <Text style={{ color: palette.muted, fontSize: 16 }}>{num(items.length)}</Text>}
        <Arrow size={18} color={palette.muted} />
      </TapRow>
      {only ? null : <SizeEase>{open && <View>{items.map((item, i) => <ItemRow key={item.key} first={i === 0} item={item} line={item.disputed && DOUBT} show={show} palette={palette} />)}</View>}</SizeEase>}
    </View>
  );
}

export default function LivesTogether({ slugs, show, palette }: { slugs: readonly string[]; show: Show; palette: Palette }) {
  const years = useMemo(() => yearsTogether(slugs.map(slug => personLife(findPerson(slug)!))), [slugs]);
  return years.map(year => (
    <View key={year.key} style={{ gap: 10, paddingTop: 12 }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 19, fontWeight: '700', textAlign: 'right' }}>{stopTitle(lifeStop({ ...year, items: [] }))}</Text>
      {year.shared.length > 0 && <Shared shared={year.shared} slugs={slugs} show={show} palette={palette} />}
      {year.own.map((items, who) => <OwnItems key={slugs[who]} slug={slugs[who]} items={items} show={show} palette={palette} />)}
    </View>
  ));
}
