import { Image, View, type LayoutRectangle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { glide, mix, part, settle } from '@/ui/motion';
import { FRAME, LitBand, LitRing, SnippetDoor, snippetFrame } from '@/ui/Snippet';
import { Moved, type Motion } from '@/ui/StepMove';
import { WELCOME_ART } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import { Cave } from './Cave';
import { at, AYAH_DOORS, doorAt, groundOf, mapTop, MECCA, meccaAt, MoreBelow, PERSON_DOORS, personDoorAt, Shot, ShotBand, SHOT_WIDTH, shotHeight, STOPS, TO_MAP, TO_PERSON, type Rect } from './stops';

type Clock = SharedValue<number>;
export type MoveProps = { clock: Clock; from: LayoutRectangle; to: LayoutRectangle; palette: Palette };

const inner = (box: LayoutRectangle) => ({ width: box.width - 2 * FRAME, height: box.height - 2 * FRAME });
const over = (box: LayoutRectangle) => ({ position: 'absolute', left: box.x, top: box.y, width: box.width, height: box.height }) as const;

export const shows = (from: number, length: number): Motion => now => {
  'worklet';
  return { opacity: part(now, from, length) };
};
export const leaves = (from: number, length: number): Motion => now => {
  'worklet';
  return { opacity: 1 - part(now, from, length) };
};
export const rises = (from: number, length: number, by: number): Motion => now => {
  'worklet';
  const come = part(now, from, length);
  return { opacity: come, transform: [{ translateY: by * (1 - settle(come)) }] };
};
const stays: Motion = () => {
  'worklet';
  return { opacity: 1 };
};
const clear: Motion = () => {
  'worklet';
  return { opacity: 0 };
};
const opensDown = (from: number, length: number, height: number): Motion => now => {
  'worklet';
  const come = glide(part(now, from, length));
  return { opacity: come > 0 ? 1 : 0, height: height * come };
};

const StopDrawing = ({ nth, box, palette, opened }: { nth: number; box: LayoutRectangle; palette: Palette; opened?: boolean }) => {
  const { Draw } = STOPS[nth];
  return <Draw {...inner(box)} palette={palette} opened={opened} />;
};

function Page({ nth, box, palette, opened }: { nth: number; box: LayoutRectangle; palette: Palette; opened?: boolean }) {
  const ground = groundOf(STOPS[nth], palette);
  return <View style={{ width: box.width, height: box.height, direction: 'rtl', ...snippetFrame(ground, STOPS[nth].bare) }}><StopDrawing nth={nth} box={box} palette={ground} opened={opened} /></View>;
}

const LIFTED = { left: 50 / 3, top: 880 / 3, width: 1222 / 3, height: 1045 / 3, dark: require('../../../assets/welcome/lifted-dark.webp'), light: require('../../../assets/welcome/lifted-light.webp') } as const;
const BANDS = [[57, 38, 300, 155], [56, 215, 1210, 156], [57, 389, 1209, 156], [57, 566, 1209, 156], [57, 740, 1209, 156], [57, 914, 1209, 156]].map(([left, top, width, height]) => ({ left: left / 3 - LIFTED.left, top: (top - 30) / 3, width: width / 3, height: height / 3 }));
const AYAH = { heading: 104, middle: 244, center: 222 };
const LIFT = { from: 90, length: 480, scale: 0.86, up: 0.05 };
const SWAP = { from: LIFT.from + LIFT.length, each: 100 };

function LiftAyah({ clock, from, to, palette }: MoveProps) {
  const [page, next] = [inner(from), inner(to)];
  const each = page.width / SHOT_WIDTH;
  const wide = next.width / SHOT_WIDTH;
  const ground = groundOf(STOPS[1], palette);
  const spot = { left: LIFTED.left * each, top: page.height - shotHeight('mushaf', page.width) + LIFTED.top * each, width: LIFTED.width * each, height: LIFTED.height * each };
  const dx = to.x + AYAH.center * wide - (from.x + spot.left + spot.width / 2);
  const dy = to.y + AYAH.middle * wide - (from.y + spot.top + spot.height / 2);
  const ends = LIFT.scale * wide / each;
  const band = (rest: (typeof BANDS)[number]) => ({ position: 'absolute', left: rest.left * each, top: rest.top * each, width: rest.width * each, height: rest.height * each }) as const;
  return (
    <>
      <Moved clock={clock} motion={leaves(60, 240)} style={over(from)}>
        <Page nth={0} box={from} palette={palette} />
        <View style={{ position: 'absolute', left: spot.left + FRAME, top: spot.top + FRAME, width: spot.width, height: spot.height }}>
          {BANDS.map((rest, i) => <View key={i} style={{ ...band(rest), backgroundColor: WELCOME_ART.page[palette.scheme] }} />)}
        </View>
      </Moved>
      <Moved clock={clock} motion={shows(140, 260)} style={{ ...over(to), direction: 'rtl', ...snippetFrame(ground) }}>
        <Moved clock={clock} motion={rises(300, 260, -20)}><ShotBand name="ayah" from={0} to={AYAH.heading} width={next.width} palette={ground} /></Moved>
        <Moved clock={clock} motion={shows(SWAP.from + SWAP.each, SWAP.each)}><ShotBand name="ayah" from={AYAH.heading} to={365} width={next.width} palette={ground} /></Moved>
        {AYAH_DOORS.map((door, nth) => {
          const place = doorAt(next.width, nth);
          return <Moved key={door.label} clock={clock} motion={rises(SWAP.from + SWAP.each + nth * 50, 260, 22)} style={{ ...at(place), zIndex: door.on ? 1 : 0 }}><SnippetDoor {...door} width={place.width} height={place.height} /></Moved>;
        })}
        <MoreBelow width={next.width} palette={ground} />
      </Moved>
      <Moved clock={clock} style={{ position: 'absolute', left: from.x + FRAME + spot.left, top: from.y + FRAME + spot.top, width: spot.width, height: spot.height }} motion={now => {
        'worklet';
        const gone = glide(part(now, LIFT.from, LIFT.length));
        const up = Math.sin(Math.PI * part(now, 0, LIFT.from + LIFT.length));
        return { opacity: 1 - part(now, SWAP.from, SWAP.each), transform: [{ translateX: dx * gone }, { translateY: dy * gone }, { scale: mix(1, ends, gone) + LIFT.up * up }] };
      }}>
        <Moved clock={clock} motion={leaves(240, 330)}>
          {BANDS.map((rest, i) => <LitBand key={i} rounded={4 * each} style={{ ...band(rest), backgroundColor: WELCOME_ART.ayah[palette.scheme] }} />)}
        </Moved>
        <Image source={LIFTED[palette.scheme]} accessible={false} fadeDuration={0} style={{ width: spot.width, height: spot.height }} />
      </Moved>
    </>
  );
}

const growing = (door: Rect, box: LayoutRectangle, within: LayoutRectangle, moves: readonly [number, number], opens?: readonly [number, number]): Motion => {
  const start = { left: within.x + FRAME + door.left, top: within.y + FRAME + door.top, width: door.width, height: door.height };
  const first = opens ? Math.min(box.height, door.height * box.width / door.width) : box.height;
  return now => {
    'worklet';
    const go = glide(part(now, moves[0], moves[1]));
    const open = opens ? glide(part(now, opens[0], opens[1])) : 1;
    return { left: mix(start.left, box.x, go), top: mix(start.top, box.y, go), width: mix(start.width, box.width, go), height: mix(start.height, mix(first, box.height, open), go) };
  };
};

function growingInside(from: number, to: number, moves: readonly [number, number], fades: readonly [number, number], leaving: boolean): Motion {
  return now => {
    'worklet';
    const faded = part(now, fades[0], fades[1]);
    return { opacity: leaving ? 1 - faded : faded, transform: [{ scale: mix(from, to, glide(part(now, moves[0], moves[1]))) }] };
  };
}

const PageLeft = ({ clock, nth, box, palette }: { clock: Clock; nth: number; box: LayoutRectangle; palette: Palette }) => (
  <Moved clock={clock} motion={leaves(60, 200)} style={over(box)}><Page nth={nth} box={box} palette={palette} opened /></Moved>
);

const TIES = { bands: [0, 70, 141, 196, 269, 338], arrows: [1, 3], comes: [560, 720, 900, 1060, 1260] };
const corner = { transformOrigin: [0, 0, 0] } as { transformOrigin: [number, number, number] };

function OpenPerson({ clock, from, to, palette }: MoveProps) {
  const [page, next] = [inner(from), inner(to)];
  const door = doorAt(page.width, TO_PERSON);
  const ground = groundOf(STOPS[2], palette);
  const moves = [40, 420] as const;
  const head = shotHeight('person', next.width);
  const each = next.width / SHOT_WIDTH;
  return (
    <>
      <PageLeft clock={clock} nth={1} box={from} palette={palette} />
      <Moved clock={clock} motion={growing(door, to, from, moves, [380, 360])} style={{ position: 'absolute', direction: 'ltr', ...snippetFrame(ground) }}>
        <Moved clock={clock} motion={growingInside(door.width / next.width, 1, moves, [200, 150], false)} style={{ position: 'absolute', left: 0, top: 0, width: next.width, height: head, ...corner }}>
          <Shot name="person" width={next.width} palette={ground} />
        </Moved>
        <Moved clock={clock} motion={growingInside(1, next.width / door.width, moves, [110, 130], true)} style={{ position: 'absolute', left: -FRAME, top: -FRAME, width: door.width, height: door.height, direction: 'rtl', ...corner }}>
          <SnippetDoor {...AYAH_DOORS[TO_PERSON]} width={door.width} height={door.height} />
        </Moved>
        {TIES.comes.map((comes, i) => {
          const [top, bottom] = [TIES.bands[i], TIES.bands[i + 1]];
          const motion = TIES.arrows.includes(i) ? opensDown(comes, 320, (bottom - top) * each) : rises(comes, 240, 10);
          return <Moved key={comes} clock={clock} motion={motion} style={{ position: 'absolute', left: 0, top: head + top * each, width: next.width, overflow: 'hidden' }}><ShotBand name="ties" from={top} to={bottom} width={next.width} palette={ground} /></Moved>;
        })}
        {PERSON_DOORS.map((door, nth) => {
          const place = personDoorAt(next.width, nth);
          return <Moved key={door.label} clock={clock} motion={rises(1300 + nth * 50, 240, 20)} style={{ ...at(place), direction: 'rtl', zIndex: door.on ? 1 : 0 }}><SnippetDoor {...door} width={place.width} height={place.height} /></Moved>;
        })}
        <MoreBelow width={next.width} palette={ground} />
      </Moved>
    </>
  );
}

function OpenMap({ clock, from, to, palette }: MoveProps) {
  const [page, next] = [inner(from), inner(to)];
  const door = personDoorAt(page.width, TO_MAP);
  const ring = meccaAt(next.width, next.height);
  const moves = [40, 480] as const;
  const point = { x: next.width * MECCA.x, y: next.height * MECCA.from };
  const doorPoint = door.height * MECCA.from;
  return (
    <>
      <PageLeft clock={clock} nth={2} box={from} palette={palette} />
      <Moved clock={clock} motion={growing(door, to, from, moves)} style={{ position: 'absolute', ...snippetFrame(palette) }}>
        <Moved clock={clock} style={{ position: 'absolute', left: 0, top: 0, width: next.width, height: next.height, transformOrigin: [point.x, point.y, 0] }} motion={now => {
          'worklet';
          const go = glide(part(now, moves[0], moves[1]));
          return { transform: [{ translateY: (doorPoint - point.y) * (1 - go) }, { scale: mix(1.25, 1, settle(part(now, 100, 620))) }] };
        }}>
          <Shot name="map" width={next.width} palette={palette} style={{ position: 'absolute', top: mapTop(next.width, next.height) }} />
          <Moved clock={clock} style={at(ring)} motion={now => {
            'worklet';
            const come = part(now, 620, 260);
            return { opacity: come, transform: [{ scale: mix(1.6, 1, settle(come)) }] };
          }}><LitRing width={ring.width} height={ring.height} style={{}} /></Moved>
        </Moved>
        <Moved clock={clock} motion={growingInside(1, next.width / door.width, moves, [90, 200], true)} style={{ position: 'absolute', left: -FRAME, top: -FRAME, width: door.width, height: door.height, direction: 'rtl', ...corner }}>
          <SnippetDoor {...PERSON_DOORS[TO_MAP]} width={door.width} height={door.height} />
        </Moved>
      </Moved>
    </>
  );
}

const NIGHT = 1300;
const COMES = 1300;
const settles = (from: number): Motion => now => {
  'worklet';
  return { transform: [{ scale: mix(from, 1, settle(part(now, NIGHT, COMES))) }] };
};

function EnterCave({ clock, from, to, palette }: MoveProps) {
  const page = inner(from);
  return (
    <>
      <Moved clock={clock} style={{ position: 'absolute', direction: 'ltr', ...snippetFrame(palette) }} motion={now => {
        'worklet';
        const go = glide(part(now, 700, 480));
        return { opacity: 1 - part(now, NIGHT + 260, 200), left: mix(from.x, to.x, go), top: mix(from.y, to.y, go), width: mix(from.width, to.width, go), height: mix(from.height, to.height, go) };
      }}>
        <Moved clock={clock} style={{ width: page.width, height: page.height, transformOrigin: [page.width * MECCA.x, page.height * MECCA.from, 0] }} motion={now => {
          'worklet';
          return { transform: [{ scale: mix(1, 2.4, glide(part(now, 40, 760))) }] };
        }}><StopDrawing nth={3} box={from} palette={palette} /></Moved>
        <Moved clock={clock} style={{ position: 'absolute', left: 0, top: 0, width: page.width, height: page.height, backgroundColor: WELCOME_ART.cave }} motion={now => {
          'worklet';
          return { opacity: glide(part(now, 620, 560)) };
        }} />
      </Moved>
      <Moved clock={clock} motion={shows(NIGHT - 60, 300)} style={{ ...over(to), direction: 'rtl', ...snippetFrame(palette) }}>
        <Cave {...inner(to)} palette={palette} motion={{
          clock, layers: { far: settles(1.03), floor: settles(1.07), rock: settles(1.1), frame: settles(1.2) }, shade: stays,
          dark: now => {
            'worklet';
            return { opacity: 0.6 * (1 - glide(part(now, NIGHT, 1100))) };
          },
          words: shows(NIGHT + 420, 320),
        }} />
      </Moved>
    </>
  );
}

const WALK = { from: 140, length: 1150 };
const pace = (now: number) => {
  'worklet';
  const go = part(now, WALK.from, WALK.length);
  return go < 0.5 ? 2 * go * go : 1 - (2 - 2 * go) ** 2 / 2;
};
const passes = (scale: number): Motion => now => {
  'worklet';
  return { transform: [{ scale: Math.exp(Math.log(scale) * pace(now)) }] };
};

export function LeaveCave({ clock, from, palette }: Omit<MoveProps, 'to'>) {
  return (
    <Moved clock={clock} motion={leaves(WALK.from + WALK.length - 200, 360)} style={{ ...over(from), direction: 'rtl', ...snippetFrame(palette) }}>
      <Cave {...inner(from)} palette={palette} motion={{ clock, layers: { far: passes(1.35), floor: passes(6), rock: passes(8.6), frame: passes(8) }, shade: leaves(160, 420), dark: clear, words: leaves(20, 200) }} />
    </Moved>
  );
}

export const MOVES = [
  { Draw: LiftAyah, heading: 330, length: 1100 },
  { Draw: OpenPerson, heading: 330, length: 1700 },
  { Draw: OpenMap, heading: 330, length: 900 },
  { Draw: EnterCave, heading: NIGHT + 200, length: NIGHT + COMES },
] as const;
export const LAST_MOVE = { heading: 1450, cards: 1500, each: 85, comes: 300, button: 1900, length: 2240 } as const;
