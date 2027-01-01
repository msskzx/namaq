import { memo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ScrollView, View, type LayoutRectangle } from 'react-native';
import { useReducedMotion, type SharedValue } from 'react-native-reanimated';
import { ArrowLeft } from 'lucide-react-native';
import { newVisit } from '@shared/feedSeen';
import { interestsAsked } from '@shared/interests';
import { RADI } from '@shared/scenes/umar';
import { Text } from '@/ui/Text';
import { FullScreen } from '@/ui/Sheet';
import Button from '@/ui/Button';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import DriftingDoors, { useDrift, type DoorRow, type Drift, type DriftDoor } from '@/ui/DriftingDoors';
import Snippet from '@/ui/Snippet';
import { Moved, MoveStage, useStepMove } from '@/ui/StepMove';
import { DOOR_GAP } from '@/ui/PictureDoor';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { INSIDE, INSIDE_NAMES } from './welcome/inside';
import { LAST_MOVE, LeaveCave, leaves, MOVES, rises, shows } from './welcome/moves';
import { groundOf, STOPS, type Size, type Stop } from './welcome/stops';

// see R0087
const ROOM = { marks: 8, head: 78, button: 50, gap: 12, bottom: 16 };
const roomFor = (height: number) => height - ROOM.marks - ROOM.head - ROOM.button - 2 * ROOM.gap - ROOM.bottom;

const REST = { title: 'ستجد أيضًا', line: 'غيّر ما يظهر لك متى شئت.', heard: `${INSIDE_NAMES.join('، ')}. غيّر ما يظهر لك متى شئت.` };

const LAST = STOPS.length;
const STEPS = Array.from({ length: LAST + 1 }, (_, i) => i);
const NAMES = [...STOPS.map(stop => stop.title), REST.title];

const withSign = (words: string) => words.replace('رضي الله عنه', RADI);

function Heading({ title, line, heard = line, palette }: { title: string; line: string; heard?: string; palette: Palette }) {
  return (
    <View style={{ gap: 2 }}>
      <Text accessibilityRole="header" accessibilityLabel={title} style={{ color: palette.ink, fontSize: 26, lineHeight: 40, fontWeight: '700', textAlign: 'right' }}>{withSign(title)}</Text>
      <Text accessibilityLabel={heard} style={{ color: palette.muted, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{withSign(line)}</Text>
    </View>
  );
}

const Page = ({ children }: { children: ReactNode }) => (
  <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: PAGE_GUTTER, paddingTop: ROOM.marks, paddingBottom: ROOM.bottom, gap: ROOM.gap }}>{children}</ScrollView>
);

const SPOTS = [0.1, 0.9, 0.7, 0.3];
const START = { height: 88, gap: 24 };
const CARD = { shape: 0.52, least: 88, words: 0.75 };

function shelfFor({ width: wide, height: tall }: Size, still: boolean) {
  const room = tall - ROOM.marks - ROOM.head - ROOM.gap - ROOM.bottom - START.height - 2 * START.gap;
  const four = Math.min(wide * 0.54 * CARD.shape, (room - 2 * DOOR_GAP) / 4);
  if (still) return { each: 2, height: four, width: (wide - DOOR_GAP) / 2 };
  const each = four >= CARD.least ? 2 : 1;
  const height = Math.round(each === 2 ? four : Math.min(wide * 0.74 * CARD.shape, room / 2));
  return { each, height, width: Math.round(height / CARD.shape) };
}

function Shelf({ page, still, drift, onDone }: { page: Size; still: boolean; drift: Drift; onDone?: () => void }) {
  const { each, height, width } = shelfFor(page, still);
  const rowsOf = (rows: readonly (readonly DriftDoor[])[], first: number) => (each === 1 ? [rows.flat()] : rows).map((doors, i): DoorRow =>
    ({ doors: still ? doors.slice(0, 2) : doors, start: -SPOTS[first + i] * (page.width - width), back: each === 2 ? i === 0 : first === 0 }));
  const doors = { width, height, words: height < CARD.least ? 1 : CARD.words, still, drift, onPress: onDone };
  return (
    <View style={{ marginHorizontal: -PAGE_GUTTER, gap: START.gap }}>
      <DriftingDoors {...doors} rows={rowsOf(INSIDE.above, 0)} />
      <View style={{ paddingHorizontal: PAGE_GUTTER }}><Button huge variant="primary" label="ابدأ" onPress={onDone} /></View>
      <DriftingDoors {...doors} rows={rowsOf(INSIDE.below, 2)} />
    </View>
  );
}

type Laid = { picture?: LayoutRectangle; button?: LayoutRectangle };
type OnLaid = (laid: Laid) => void;

const Onward = ({ onPress, onLaid }: { onPress?: () => void; onLaid?: OnLaid }) => (
  <View style={{ marginTop: 'auto', height: ROOM.button, justifyContent: 'center', alignItems: 'flex-end' }} onLayout={event => onLaid?.({ button: event.nativeEvent.layout })}>
    <Button variant="plain" Icon={ArrowLeft} label="تابع" onPress={onPress} />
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
      <Onward onPress={onNext} onLaid={onLaid} />
    </Page>
  );
}

function RestPage({ page, still, drift, onDone, onLaid, palette }: { page: Size; still: boolean; drift: Drift; onDone: () => void; onLaid: OnLaid; palette: Palette }) {
  return (
    <Page>
      <Heading {...REST} palette={palette} />
      <View style={{ marginVertical: 'auto' }} onLayout={event => onLaid({ picture: event.nativeEvent.layout, button: event.nativeEvent.layout })}><Shelf page={page} still={still} drift={drift} onDone={onDone} /></View>
    </Page>
  );
}

const Between = memo(function Between({ clock, at, laid, page, drift, palette }: { clock: SharedValue<number>; at: number; laid: readonly Laid[]; page: Size; drift: Drift; palette: Palette }) {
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
          <Moved clock={clock} motion={rises(LAST_MOVE.cards, LAST_MOVE.comes, 24)}><Shelf page={page} still={false} drift={drift} /></Moved>
        </View>
      </>}
      <Moved clock={clock} motion={leaves(leaving ? 200 : Infinity, 200)} style={foot}><Onward /></Moved>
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
  const drift = useDrift(!asked && !reduced && from >= LAST - 1);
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
          : <RestPage page={size} still={reduced} drift={drift} onDone={done} onLaid={lay(at)} palette={palette} />} />
        <MoveStage move={move} palette={palette}>{from < LAST ? <Between key={from} clock={move.clock} at={from} laid={laid} page={page} drift={drift} palette={palette} /> : null}</MoveStage>
      </View>
    </FullScreen>
  );
}
