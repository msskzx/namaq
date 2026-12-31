import { memo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ScrollView, View, type LayoutRectangle } from 'react-native';
import { useReducedMotion, type SharedValue } from 'react-native-reanimated';
import { ArrowLeft, Check } from 'lucide-react-native';
import { newVisit } from '@shared/feedSeen';
import { interestsAsked } from '@shared/interests';
import { RADI } from '@shared/scenes/umar';
import { Text } from '@/ui/Text';
import { FullScreen } from '@/ui/Sheet';
import Button from '@/ui/Button';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import Snippet from '@/ui/Snippet';
import { Moved, MoveStage, useStepMove } from '@/ui/StepMove';
import { HALF_SHAPE, HalfDoors } from '@/ui/SectionDoors';
import { DOOR_GAP } from '@/ui/PictureDoor';
import type { HeadArt } from '@/ui/headArt';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { LAST_MOVE, LeaveCave, leaves, MOVES, rises, shows } from './welcome/moves';
import { groundOf, STOPS, type Size, type Stop } from './welcome/stops';

// see R0087
const ROOM = { marks: 8, head: 78, button: 50, gap: 12, bottom: 16 };
const roomFor = (height: number) => height - ROOM.marks - ROOM.head - ROOM.button - 2 * ROOM.gap - ROOM.bottom;

const MORE: readonly { label: string; art: HeadArt }[] = [
  { label: 'الحديث', art: 'hadith' }, { label: 'التراجم', art: 'people' },
  { label: 'قصص الأنبياء', art: 'prophets' }, { label: 'السيرة', art: 'stories' },
  { label: 'الأذكار', art: 'adhkar' }, { label: 'الاختبارات', art: 'quiz' },
  { label: 'الغزوات', art: 'battles' }, { label: 'المتشابهات', art: 'trees' },
  { label: 'النسب', art: 'nasab' }, { label: 'العلاقات', art: 'ties' },
];
const REST = { title: 'ستجد أيضًا', line: 'ابدأ الآن، وغيّر ما يظهر لك متى شئت.' };

const LAST = STOPS.length;
const STEPS = Array.from({ length: LAST + 1 }, (_, i) => i);
const NAMES = [...STOPS.map(stop => stop.title), REST.title];

const withSign = (words: string) => words.replace('رضي الله عنه', RADI);

function Heading({ title, line, palette }: { title: string; line: string; palette: Palette }) {
  return (
    <View style={{ gap: 2 }}>
      <Text accessibilityRole="header" accessibilityLabel={title} style={{ color: palette.ink, fontSize: 26, lineHeight: 40, fontWeight: '700', textAlign: 'right' }}>{withSign(title)}</Text>
      <Text accessibilityLabel={line} style={{ color: palette.muted, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{withSign(line)}</Text>
    </View>
  );
}

const Page = ({ children }: { children: ReactNode }) => (
  <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: PAGE_GUTTER, paddingTop: ROOM.marks, paddingBottom: ROOM.bottom, gap: ROOM.gap }}>{children}</ScrollView>
);

const cardsThatFit = ({ width, height }: Size) => 2 * Math.max(3, Math.floor((roomFor(height) + DOOR_GAP) / (Math.round((width - DOOR_GAP) / 2 * HALF_SHAPE) + DOOR_GAP)));

type Laid = { picture?: LayoutRectangle; button?: LayoutRectangle };
type OnLaid = (laid: Laid) => void;

const Onward = ({ last, onPress, onLaid }: { last: boolean; onPress?: () => void; onLaid?: OnLaid }) => (
  <View style={{ marginTop: 'auto', height: ROOM.button, justifyContent: 'center', alignItems: last ? 'stretch' : 'flex-end' }} onLayout={event => onLaid?.({ button: event.nativeEvent.layout })}>
    {last ? <Button big variant="primary" Icon={Check} label="ابدأ" onPress={onPress} /> : <Button variant="plain" Icon={ArrowLeft} label="تابع" onPress={onPress} />}
  </View>
);

function StopPage({ stop, page, onNext, onLaid, palette }: { stop: Stop; page: Size; onNext: () => void; onLaid: OnLaid; palette: Palette }) {
  const { title, line, size, Draw } = stop;
  const { width, height } = size(page.width - 2 * PAGE_GUTTER - 2, roomFor(page.height));
  const drawn = groundOf(stop, palette);
  return (
    <Page>
      <Heading title={title} line={line} palette={palette} />
      <View style={{ alignSelf: 'center' }} onLayout={event => onLaid({ picture: event.nativeEvent.layout })}>
        <Snippet label={line} onPress={onNext} width={width} height={height} bare={stop.bare} palette={drawn}><Draw width={width} height={height} palette={drawn} /></Snippet>
      </View>
      <Onward last={false} onPress={onNext} onLaid={onLaid} />
    </Page>
  );
}

function RestPage({ page, onDone, onLaid, palette }: { page: Size; onDone: () => void; onLaid: OnLaid; palette: Palette }) {
  return (
    <Page>
      <Heading {...REST} palette={palette} />
      <View onLayout={event => onLaid({ picture: event.nativeEvent.layout })}><HalfDoors links={MORE.slice(0, cardsThatFit(page))} across={2} onAny={onDone} /></View>
      <Onward last onPress={onDone} onLaid={onLaid} />
    </Page>
  );
}

const Between = memo(function Between({ clock, at, laid, page, palette }: { clock: SharedValue<number>; at: number; laid: readonly Laid[]; page: Size; palette: Palette }) {
  const [from, to] = [laid[at], laid[at + 1]];
  if (!from?.picture || !from.button || !to?.picture) return null;
  const leaving = at + 1 === LAST;
  const times = leaving ? LAST_MOVE : MOVES[at];
  const head = { position: 'absolute', top: ROOM.marks, left: PAGE_GUTTER, right: PAGE_GUTTER, direction: 'rtl' } as const;
  const foot = { position: 'absolute', left: from.button.x, top: from.button.y, width: from.button.width, direction: 'rtl' } as const;
  const { Draw } = leaving ? { Draw: null } : MOVES[at];
  return (
    <>
      <Moved clock={clock} motion={leaves(60, 180)} style={head}><Heading title={STOPS[at].title} line={STOPS[at].line} palette={palette} /></Moved>
      <Moved clock={clock} motion={shows(times.heading, 220)} style={head}><Heading {...(leaving ? REST : STOPS[at + 1])} palette={palette} /></Moved>
      {Draw ? <Draw clock={clock} from={from.picture} to={to.picture} palette={palette} /> : <>
        <LeaveCave clock={clock} from={from.picture} palette={palette} />
        <View style={{ position: 'absolute', left: to.picture.x, top: to.picture.y, width: to.picture.width, direction: 'rtl', gap: DOOR_GAP }}>
          {MORE.slice(0, cardsThatFit(page)).flatMap((_, i, all) => (i % 2 ? [] : [
            <Moved key={i} clock={clock} motion={rises(LAST_MOVE.cards + i / 2 * LAST_MOVE.each, LAST_MOVE.comes, -12)}><HalfDoors links={all.slice(i, i + 2)} across={2} /></Moved>,
          ]))}
        </View>
      </>}
      <Moved clock={clock} motion={leaves(leaving ? 200 : Infinity, 200)} style={foot}><Onward last={false} /></Moved>
      {leaving ? <Moved clock={clock} motion={shows(LAST_MOVE.button, 250)} style={foot}><Onward last /></Moved> : null}
    </>
  );
});

export default function Welcome({ palette }: { palette: Palette }) {
  const asked = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  const [step, setStep] = useState(0);
  const [laid, setLaid] = useState<readonly Laid[]>([]);
  const [page, setPage] = useState<Size>({ width: 0, height: 0 });
  const move = useStepMove();
  const reduced = useReducedMotion();
  const pick = (at: number) => { move.stop(); setStep(at); };
  useOnChange([asked], () => { if (!asked) pick(0); });
  const done = () => { interestsAsked.write(); newVisit(); };
  const lay = (at: number): OnLaid => part => setLaid(was => Object.assign([...was], { [at]: { ...was[at], ...part } }));
  const from = move.from ?? step;
  const whole = (at: number) => {
    const spot = laid[at];
    return !!spot?.picture && !!spot.button && spot.button.y + spot.button.height <= page.height;
  };
  const next = () => {
    if (move.from !== null) return;
    move.start(step, reduced || !whole(step) || !whole(step + 1) ? null : step + 1 === LAST ? LAST_MOVE.length : MOVES[step].length, () => setStep(step + 1));
  };
  return (
    <FullScreen open={!asked} onClose={done} title="" end={step < LAST ? 'تخطَّ' : null} palette={palette}>
      <View style={{ zIndex: 1 }}><StepDots names={NAMES} at={step} onPick={pick} palette={palette} /></View>
      <View style={{ flex: 1, marginTop: -ROOM.marks }} onLayout={event => { const { width, height } = event.nativeEvent.layout; setPage({ width, height }); }}>
        <Pager data={STEPS} index={step} onIndex={setStep} still={move.from !== null} keyOf={String} renderPage={(at, size) => at < LAST
          ? <StopPage stop={STOPS[at]} page={size} onNext={next} onLaid={lay(at)} palette={palette} />
          : <RestPage page={size} onDone={done} onLaid={lay(at)} palette={palette} />} />
        <MoveStage move={move} palette={palette}>{from < LAST ? <Between key={from} clock={move.clock} at={from} laid={laid} page={page} palette={palette} /> : null}</MoveStage>
      </View>
    </FullScreen>
  );
}
