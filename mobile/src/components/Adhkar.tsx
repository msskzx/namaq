import Parted from '@/ui/Parted';
import PageHead from '@/ui/PageHead';
import { useMemo } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useMarkIn } from '@/ui/motion';
import { Bandage, Bed, Bell, BellOff, Check, ChevronLeft, ChevronRight, CircleDashed, CloudRain, DoorOpen, Droplets, Leaf, LifeBuoy, Luggage, Moon, Mosque, RotateCcw, Shirt, Sun, Sunrise, Utensils, Volume2 } from 'lucide-react-native';
import { ADHKAR, adhkarFor, dhikrReport, dhikrLabel, dhikrMatches, dhikrPlaces, dhikrSaying, dhikrSayingParts, dhikrTarget, narrationWords, stepAt, type AdhkarOccasion, type Dhikr, type DhikrNarration, type DhikrSahih } from '@shared/adhkar';
import { ADHKAR_TABS, ADHKAR_TITLES, adhkarReportSource, adhkarSource, narrationCite, narrationsSource, sahihCite, sahihReportSource } from '@shared/adhkarCite';
import { litRuns } from '@shared/litRuns';
import { routeWords } from '@shared/hadith/reportText';
import { searchPattern } from '@shared/bookReader';
import { counted, num } from '@shared/quran/arabicNumber';
import type { AdhkarTime } from '@shared/adhanAlerts';
import Card, { CardWithRow } from '@/ui/Card';
import { CARD_EDGE } from '@/ui/cardLook';
import CountRing from '@/ui/CountRing';
import Preserved, { type Marks } from '@/ui/Preserved';
import { PassageSave, PassageShare, SharedCard, ShareHead } from '@/ui/CardShare';
import OpenButton from '@/ui/OpenButton';
import Button, { BUTTON_SIDE, ButtonFace } from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import { AyatRange } from './AyahLines';
import { buzz } from '@/lib/haptics';
import { ALERTS_SUPPORTED, allowAlerts, useForeground } from '@/lib/adhan';
import { openPhoneSettings } from '@/lib/phoneSettings';
import { useAlertsBlocked } from '@/lib/alertsBlocked';
import { openDhikr, openDhikrDetails, showAdhkar, useAdhkarPlace, useSaidToday } from '@/lib/adhkar';
import { isCounted, saidCount, saidDone, saidKey, type SaidToday } from '@shared/adhkarCount';
import { useLinkedHadith } from '@/lib/sahih';
import { openSahih } from '@/lib/ways';
import { scenesOfDhikr } from '@/lib/links';
import SceneLinkCard from './scenes/SceneLinkCard';
import { adhkarAlerts, prayerPlace } from '@/lib/settings';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';
import { useGuidePress } from '@/lib/hooks/useGuidePress';
import PrayerRug from './PrayerRug';
import { GuideDot, GuideLight } from '@/components/HubGuide';
import { SECTION_LINE } from '@/lib/sectionLines';

export const ADHKAR_ICONS = { morning: Sun, evening: Moon, sleep: Bed, waking: Sunrise, 'after-prayer': CircleDashed, clothing: Shirt, 'leaving-home': DoorOpen, food: Utensils, travel: Luggage, wudu: Droplets, adhan: Volume2, mosque: Mosque, 'in-prayer': PrayerRug, distress: LifeBuoy, illness: Bandage, death: Leaf, weather: CloudRain } as const;
const GAP = 16;
const REMINDER: Partial<Record<AdhkarOccasion, { time: AdhkarTime; label: string }>> = {
  morning: { time: 'morning', label: 'تذكير بأذكار الصباح بعد الفجر' },
  evening: { time: 'evening', label: 'تذكير بأذكار المساء بعد العصر' },
};

function QuranPage({ item, palette }: { item: Dhikr; palette: Palette }) {
  if (item.content.kind !== 'quran') return null;
  return (
    <View style={{ gap: 10 }}>
      {item.content.ranges.map(range => (
        <AyatRange key={range.surah} from={`${range.surah}:${range.from}`} to={`${range.surah}:${range.to}`} palette={palette} />
      ))}
    </View>
  );
}

function Moment({ item, heading = false, palette }: { item: Dhikr; heading?: boolean; palette: Palette }) {
  return item.moment ? <Text accessibilityRole={heading ? 'header' : undefined} style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{item.moment}</Text> : null;
}

export function DhikrBody({ item, palette, lit, onTap }: { item: Dhikr; palette: Palette; lit?: string; onTap?: () => void }) {
  const saying = dhikrSaying(item);
  return (
    <View style={{ gap: 6 }}>
      <Moment item={item} palette={palette} />
      {saying.length
        ? <Preserved passage={saying} quran={palette.quote} lit={lit ? [lit] : []} band={bandTone(palette, 'mark')} selectable={!onTap}
            style={{ color: palette.ink, fontSize: 21, lineHeight: 40, textAlign: 'right' }} />
        : <QuranPage item={item} palette={palette} />}
    </View>
  );
}

function useReminder(time: AdhkarTime | undefined, onPlace: () => void) {
  const [alerts, setAlerts] = adhkarAlerts.use();
  const [place] = prayerPlace.use();
  const back = useForeground();
  const on = !!time && alerts[time];
  const [blocked, setBlocked] = useAlertsBlocked(on, [back]);
  const toggle = async () => {
    if (!time) return;
    buzz();
    if (on) { setAlerts({ ...adhkarAlerts.get(), [time]: false }); return; }
    if (!place) { onPlace(); return; }
    const ok = await allowAlerts();
    setBlocked(!ok);
    if (ok) setAlerts({ ...adhkarAlerts.get(), [time]: true });
  };
  return { on, blocked, toggle };
}

export const adhkarCount = (n: number) => (n === 1 ? 'ذكر واحد' : n === 2 ? 'ذكران' : n <= 10 ? `${num(n)} أذكار` : `${num(n)} ذكرًا`);

const saidOf = (counts: SaidToday['counts'], occasion: AdhkarOccasion) => adhkarFor(occasion).filter(item => saidDone(counts, saidKey(occasion, item.id))).length;

const today = (occasion: AdhkarOccasion) => (occasion === 'after-prayer' ? '' : ' اليوم');

const BOOK_NOTE = 'جمعها النووي في «الأذكار»، والحكم على كل حديث باسم قائله.';

function SaidMark({ said, target, palette }: { said: number; target: number; palette: Palette }) {
  if (said >= target) {
    return <View style={{ width: MARK, height: MARK, borderRadius: MARK / 2, backgroundColor: palette.green, alignItems: 'center', justifyContent: 'center' }}><Check size={20} strokeWidth={3} color={palette.onTint} /></View>;
  }
  return (
    <View style={{ width: MARK, height: MARK, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ position: 'absolute' }}><CountRing count={said} target={target} done={false} size={MARK} stroke={3} palette={palette} /></View>
      {target > 1 && <Text style={{ color: palette.ink, fontSize: target >= 100 ? 12 : 16 }}>{num(target)}</Text>}
    </View>
  );
}

const MARK = 38;
const TIMES: Parameters<typeof counted>[1] = ['مرة', 'مرتين', 'مرات', 'مرة'];

function DhikrRow({ item, occasion, said, first, grouped = false, palette }: { item: Dhikr; occasion: AdhkarOccasion; said: number; first: boolean; grouped?: boolean; palette: Palette }) {
  const target = dhikrTarget(item);
  const done = said >= target;
  const saying = dhikrSaying(item);
  const counts = isCounted(occasion);
  const row = { color: done ? palette.muted : palette.ink, fontSize: 18, lineHeight: 31 };
  const state = done ? `، ${saidWord(occasion)}` : target > 1 ? `، ${said ? `قلت ${num(said)} من ${num(target)}` : counted(target, TIMES)}` : '';
  return (
    <TapRow onPress={() => openDhikr(occasion, item.id)} label={`${item.moment ? `${item.moment}: ` : ''}${dhikrLabel(item)}${counts ? state : ''}`}
      style={{ alignItems: 'center', gap: 14, paddingTop: grouped && item.moment && first ? 4 : 16, paddingBottom: 16, ...(first ? {} : { borderTopWidth: 1, borderColor: `${palette.rule}66` }) }}>
      {counts && <SaidMark said={said} target={target} palette={palette} />}
      <View style={{ flex: 1 }}>
        {!grouped && <Moment item={item} palette={palette} />}
        {saying.length ? <Preserved passage={saying} quran={palette.quote} lines={2} style={row} /> : <Text numberOfLines={2} style={row}>{dhikrPlaces(item)}</Text>}
      </View>
      {!counts && <ChevronLeft size={18} color={palette.muted} />}
    </TapRow>
  );
}

function Times({ query, palette }: { query: string; palette: Palette }) {
  const [count] = useSaidToday();
  const found = useMemo(() => {
    const pattern = searchPattern(query);
    if (!pattern) return null;
    return ADHKAR.filter(item => dhikrMatches(item, pattern));
  }, [query]);
  return (
    <View style={{ gap: GAP }}>
      {found
        ? <Card uncapped="later" palette={palette} pad={[4, 14]} gap={0}>
          {found.length
            ? found.map((item, i) => {
              const occasion = ADHKAR_TABS.find(tab => item.occasions.includes(tab))!;
              return <DhikrRow key={item.id} item={item} occasion={occasion} said={saidCount(count, saidKey(occasion, item.id))} first={i === 0} palette={palette} />;
            })
            : <Text style={{ color: palette.muted, fontSize: 15, paddingVertical: 12 }}>لا ذكر بهذه الكلمات.</Text>}
        </Card>
        : <Card uncapped="later" palette={palette} pad={[4, 14]} gap={0}>
          {ADHKAR_TABS.map((occasion, i) => {
            const Icon = ADHKAR_ICONS[occasion];
            const all = adhkarFor(occasion).length;
            const said = saidOf(count, occasion);
            const sub = said ? `${adhkarCount(all)}، قلت ${num(said)}${today(occasion)}` : adhkarCount(all);
            return (
              <View key={occasion}>
              <TapRow onPress={() => showAdhkar(occasion)} label={`أذكار ${ADHKAR_TITLES[occasion]}، ${sub}`}
                style={{ alignItems: 'center', gap: 12, paddingVertical: 12, ...(i ? { borderTopWidth: 1, borderColor: `${palette.rule}66` } : {}) }}>
                <Icon size={22} color={said === all ? palette.green : palette.ink} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.ink, fontSize: 19 }}>أذكار {ADHKAR_TITLES[occasion]}</Text>
                  <Text style={{ color: palette.muted, fontSize: 14 }}>{sub}</Text>
                </View>
                <ChevronLeft size={18} color={palette.muted} />
              </TapRow>
              {i === 0 && <GuideDot step="adhkar" lights="two" />}
              </View>
            );
          })}
        </Card>}
      <Text style={{ color: palette.muted, fontSize: 13 }}>{BOOK_NOTE}</Text>
    </View>
  );
}

export function AdhkarHead({ query, palette }: { query: string; palette: Palette }) {
  const place = useAdhkarPlace();
  const [count] = useSaidToday();
  const occasion = query.trim() ? null : place;
  if (!occasion) return <PageHead art="adhkar" title="الأذكار" line={SECTION_LINE.adhkar} palette={palette} />;
  const all = adhkarFor(occasion).length;
  const said = saidOf(count, occasion);
  return <PageHead art="adhkar" title={`أذكار ${ADHKAR_TITLES[occasion]}`} sub={said ? `قلت ${num(said)} من ${num(all)}${today(occasion)}` : adhkarCount(all)} palette={palette} />;
}

function TimeList({ occasion, palette, onPlace }: { occasion: AdhkarOccasion; palette: Palette; onPlace: () => void }) {
  const [count] = useSaidToday();
  const items = adhkarFor(occasion);
  const toSay = Math.max(0, items.findIndex(item => !saidDone(count, saidKey(occasion, item.id))));
  const reminder = ALERTS_SUPPORTED ? REMINDER[occasion] : undefined;
  const bell = useReminder(reminder?.time, onPlace);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 44 }}>
        <View style={{ marginRight: -BUTTON_SIDE }}><Button variant="plain" iconFirst Icon={ChevronRight} label="الأذكار" onPress={() => showAdhkar(null)} /></View>
        {reminder && <IconButton name="ذكّرني" Icon={bell.on ? Bell : BellOff} label={reminder.label} onPress={bell.toggle} on={bell.on} />}
      </View>
      {bell.blocked && <Button variant="plain" Icon={BellOff} label="التنبيهات موقوفة، فاسمح بها من إعدادات الجوال" onPress={openPhoneSettings} />}
      <Card uncapped="later" palette={palette} pad={[0, 16]} gap={0}>
        {items.map((item, i) => {
          const opens = !!item.moment && item.moment !== items[i - 1]?.moment;
          return (
            <View key={item.id} style={opens && i > 0 ? { borderTopWidth: 1, borderColor: `${palette.rule}66` } : undefined}>
              {opens && <View style={{ paddingTop: 16 }}><Moment heading item={item} palette={palette} /></View>}
              <View><DhikrRow grouped item={item} occasion={occasion} said={saidCount(count, saidKey(occasion, item.id))} first={i === 0 || opens} palette={palette} />{i === toSay && <GuideDot step="adhkar" at="end" />}</View>
            </View>
          );
        })}
      </Card>
      <Text style={{ color: palette.muted, fontSize: 13 }}>{BOOK_NOTE}</Text>
    </View>
  );
}

export default function Adhkar({ query = '', palette, onPlace }: { query?: string; palette: Palette; onPlace: () => void }) {
  const occasion = useAdhkarPlace();
  useGuidePress('adhkar', occasion ? 1 : 0);
  return occasion && !query.trim() ? <TimeList occasion={occasion} palette={palette} onPlace={onPlace} /> : <Times query={query} palette={palette} />;
}

function Meter({ item, occasion, count, done, palette }: { item: Dhikr; occasion: AdhkarOccasion; count: number; done: boolean; palette: Palette }) {
  const target = dhikrTarget(item);
  const now = done ? undefined : stepAt(item, count);
  const markIn = useMarkIn(done);
  return (
    <View accessible accessibilityLabel={countLabel(item, count, occasion)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <CountRing count={count} target={target} parts={item.steps?.map(step => step.count)} done={done} palette={palette} />
      {done
        ? <Animated.View style={markIn}><Text style={{ color: palette.green, fontSize: 18 }}>{saidWord(occasion)}</Text></Animated.View>
        : <Text style={{ color: palette.ink, fontSize: 18 }}>{target > 1 ? (count ? `${num(now?.said ?? count)} من ${num(now?.step.count ?? target)}` : counted(now?.step.count ?? target, TIMES)) : ''}</Text>}
    </View>
  );
}

const saidWord = (occasion: AdhkarOccasion) => (occasion === 'after-prayer' ? 'قلته بعد هذه الصلاة' : 'قلته اليوم');

const holdOpensAyahMenu = () => undefined;

function countLabel(item: Dhikr, count: number, occasion: AdhkarOccasion) {
  const target = dhikrTarget(item);
  if (count >= target) return saidWord(occasion);
  if (target === 1) return 'قلته';
  const now = stepAt(item, count);
  return `عُدَّ مرة، ${num(now?.said ?? count)} من ${num(now?.step.count ?? target)}${now ? `، ${now.step.quote}` : ''}`;
}

const DOT_ROOM = 44;
const METER_BELOW = 62;
const COUNTER_SIDE = 11;
const COUNTER_PAD: [number, number] = [14, COUNTER_SIDE];
const COUNTER_OUT = { marginHorizontal: -(COUNTER_SIDE + CARD_EDGE) };

const REPORT = { fontSize: 17, lineHeight: 32, textAlign: 'right' } as const;

const DetailHead = ({ palette, children }: { palette: Palette; children: string }) =>
  <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18 }}>{children}</Text>;

function NawawiReport({ item, palette }: { item: Dhikr; palette: Palette }) {
  return (
    <SharedCard uncapped="home" palette={palette} pad={18} source={[adhkarReportSource(item)]} shareLabel="شارك الحديث">
      <Preserved passage={dhikrReport(item)} quran={palette.quote} style={{ ...REPORT, color: palette.ink }} />
    </SharedCard>
  );
}

export function DhikrDetails({ item, palette }: { item: Dhikr; palette: Palette }) {
  const { sahih, narrations } = item;
  const nawawi = <NawawiReport item={item} palette={palette} />;
  return (
    <View style={{ gap: 16 }}>
      {sahih ? <SahihReport item={item} sahih={sahih} palette={palette} /> : nawawi}
      {narrations && <Parted><OtherNarrations narrations={narrations} heading={sahih && narrations.every(each => 'book' in each) ? 'روايات أخرى في الصحيحين' : 'روايات أخرى'} palette={palette} /></Parted>}
      {sahih && <Parted><DetailHead palette={palette}>من كتاب الأذكار للنووي</DetailHead>{nawawi}</Parted>}
      {scenesOfDhikr(item).map(id => <SceneLinkCard key={id} id={id} palette={palette} />)}
    </View>
  );
}

function SahihReport({ item, sahih, palette }: { item: Dhikr; sahih: DhikrSahih; palette: Palette }) {
  const route = useLinkedHadith(sahih.book, sahih.n)?.routes.find(each => each.shamela === sahih.shamela);
  if (!route) return null;
  const { chain, words } = routeWords(sahih.book, sahih.n, route);
  const parts = dhikrSayingParts(item);
  const said: Marks = { runs: text => litRuns(text, parts).map(run => ({ text: run.text, mark: run.lit ? 'said' : undefined })), looks: { said: { color: palette.ink } } };
  return (
    <SharedCard uncapped="home" palette={palette} pad={18} source={[sahihReportSource(sahih)]} shareLabel="شارك الحديث"
      row={<OpenButton what="الحديث" label={`افتح ${sahihCite(sahih)}`} onPress={() => openSahih(sahih.book, sahih.n)} />}>
      <Text style={{ ...REPORT, color: palette.muted }}>
        <Preserved inline passage={chain} quran={palette.quote} />
        <Preserved inline passage={words} quran={palette.quote} marks={said} style={parts.length ? undefined : { color: palette.ink }} />
      </Text>
    </SharedCard>
  );
}

function Narration({ narration, palette }: { narration: DhikrNarration; palette: Palette }) {
  const lead = narration.lead ?? '';
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={{ ...REPORT, color: palette.ink }}>
        {lead ? <Preserved inline passage={narrationWords(narration, lead)} quran={palette.quote} selectable={false} style={{ color: palette.muted }} /> : null}
        <Preserved inline passage={narrationWords(narration, narration.quote.slice(lead.length))} quran={palette.quote} selectable={false} lit={narration.differs} band={bandTone(palette, 'mark')} />
      </Text>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{narrationCite(narration)}</Text>
    </View>
  );
}

function OtherNarrations({ narrations, heading, palette }: { narrations: readonly DhikrNarration[]; heading: string; palette: Palette }) {
  const source = narrationsSource(narrations);
  return (
    <View>
      <DetailHead palette={palette}>{heading}</DetailHead>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>المظلَّل هو ما يختلف</Text>
      <CardWithRow uncapped="home" palette={palette} pad={[2, 18]} gap={0} source={source && [source]}>
        {narrations.map((narration, i) => {
          const row = { alignItems: 'center', gap: 12, paddingVertical: 14, ...(i ? { borderTopWidth: 1, borderColor: `${palette.rule}66` } : {}) } as const;
          return 'book' in narration
            ? <TapRow key={narration.quote} role="link" label={`${narration.quote}، ${sahihCite(narration)}، يفتح الحديث`} onPress={() => openSahih(narration.book, narration.n)} style={row}>
              <Narration narration={narration} palette={palette} />
              <ChevronLeft size={18} color={palette.muted} />
            </TapRow>
            : <View key={narration.quote} style={{ flexDirection: 'row', ...row }}><Narration narration={narration} palette={palette} /></View>;
        })}
      </CardWithRow>
    </View>
  );
}

const COUNTER_ROW = { alignItems: 'center', gap: 10, paddingHorizontal: 18, minHeight: 64, borderTopWidth: 1 } as const;

export function DhikrCounterRow({ item, occasion, count, onTap, palette }: { item: Dhikr; occasion: AdhkarOccasion; count: number; onTap: () => void; palette: Palette }) {
  const target = dhikrTarget(item);
  const row = { ...COUNTER_ROW, borderColor: `${palette.rule}66` };
  const meter = <Meter item={item} occasion={occasion} count={count} done={count >= target} palette={palette} />;
  if (count >= target) return <View style={{ flexDirection: 'row', ...row }}>{meter}</View>;
  return (
    <TapRow onPress={onTap} label={countLabel(item, count, occasion)} style={row}>
      {meter}
      <View style={{ flex: 1 }} />
      <ButtonFace label={target > 1 ? 'عُدّ' : 'قلته'} />
    </TapRow>
  );
}

export function DhikrCard({ item, occasion, counter, detailsApart = false, guide, palette }: { guide?: 'here' | 'near'; item: Dhikr; occasion: AdhkarOccasion; detailsApart?: boolean;
  counter?: { count: number; onTap: () => void; onReset: () => void }; palette: Palette }) {
  const count = counter?.count ?? 0;
  const done = !!counter && count >= dhikrTarget(item);
  const counting = counter && !done ? counter : undefined;
  const pointed = counting && guide === 'here';
  const now = counting ? stepAt(item, count) : undefined;
  const meter = counter && <Meter item={item} occasion={occasion} count={count} done={done} palette={palette} />;
  const quran = item.content.kind === 'quran';
  const source = adhkarSource(item);
  const shareWithoutCount = <PassageShare label="شارك الذكر" head={<ShareHead title={`من أذكار ${ADHKAR_TITLES[occasion]}`} palette={palette} />} sources={[source]}
    pad={18} gap={12} palette={palette}><DhikrBody item={item} palette={palette} /></PassageShare>;
  return (
    <View style={{ gap: 16 }}>
      <CardWithRow uncapped="home" palette={palette} gap={12} source={[source]}
        {...(counter ? { pad: COUNTER_PAD, style: COUNTER_OUT, outline: done ? palette.green : 'transparent' } : { pad: 18 })}
        onPress={counting?.onTap} onLongPress={counting && quran ? holdOpensAyahMenu : undefined}
        accessibilityRole={counting ? 'button' : undefined} accessibilityLabel={counting ? `${countLabel(item, count, occasion)}${item.steps ? '' : `، ${dhikrLabel(item)}`}` : undefined}
        lead={quran ? meter : undefined}
        row={<>{detailsApart && <OpenButton what="التفاصيل" label="افتح تفاصيل الذكر" onPress={() => openDhikrDetails(occasion, item.id)} />}{counter && count > 0 && <IconButton name="من جديد" Icon={RotateCcw} label="من جديد" onPress={counter.onReset} />}<PassageSave saves={{ kind: 'adhkar', item: item.id, text: `من أذكار ${ADHKAR_TITLES[occasion]}` }} />{shareWithoutCount}</>}>
        <DhikrBody item={item} lit={count ? now?.step.quote : undefined} onTap={counting?.onTap} palette={palette} />
        {guide && <View style={{ height: DOT_ROOM }}>{pointed && <GuideDot step="adhkar" at="middle" lights="none" />}</View>}
        {pointed && <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: quran ? -METER_BELOW : 0 }}><GuideLight step="adhkar" lights="across" /></View>}
        {!quran && meter ? <View style={{ paddingTop: 10, borderTopWidth: 1, borderColor: `${palette.rule}66` }}>{meter}</View> : null}
      </CardWithRow>
      {!detailsApart && <DhikrDetails item={item} palette={palette} />}
    </View>
  );
}
