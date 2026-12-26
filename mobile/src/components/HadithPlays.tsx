import { createContext, useContext, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { once } from '@shared/once';
import type { Told } from '@shared/hadith/reportText';
import { hadithFilm, type FILM_SPEEDS } from '@shared/video/hadithFilm';
import { HADITH_PLAYER, hadithVideoPage, readStudioMessage } from '@shared/video/hadithVideo';
import { filmParts } from '@/lib/filmParts';
import { hadithLook } from '@/lib/hadithVideo';
import { useInView, type FeedWindow } from '@/lib/hooks/useInView';
import { useLatest } from '@/lib/hooks/useLatest';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { CARD_FADE } from '@/ui/Card';
import { cardCap, isTablet, usePageWidth } from '@/ui/column';
import { CutWindow } from '@/ui/FadeCut';
import TapLayer from '@/ui/TapLayer';
import { WayButton } from './HadithModes';
import VideoFrame, { type FrameHandle } from './VideoFrame';

const SHAPE = HADITH_PLAYER.frame.width / HADITH_PLAYER.frame.height;
const FEED_SPEED: (typeof FILM_SPEEDS)[number] = 1.5;

export const FeedWindowContext = createContext<FeedWindow | null>(null);

const parts = once(() => filmParts());

export function useHadithPlays() {
  const inFeed = useContext(FeedWindowContext) !== null;
  const calm = useReducedMotion();
  const reader = useScreenReader();
  const [picked, setPicked] = useState<'watch' | 'drawing'>();
  const mode = picked ?? (calm || reader ? 'drawing' : 'watch');
  const other = mode === 'watch' ? 'drawing' : 'watch';
  return { plays: inFeed && mode === 'watch', way: inFeed ? <WayButton way={other} onPress={() => setPicked(other)} /> : undefined };
}

function useFilmBox() {
  const page = usePageWidth() - 2 * PAGE_GUTTER;
  const { width, height } = useWindowDimensions();
  const cap = cardCap(width, height);
  return isTablet(width, height) ? { width: page, height: cap } : { width: page, height: Math.min(page / SHAPE, cap) };
}

export function FilmPlace({ palette, children }: { palette: Palette; children: React.ReactNode }) {
  const { height } = useFilmBox();
  return (
    <View style={{ height, overflow: 'hidden' }}>
      <CutWindow most={height} fade={CARD_FADE} palette={palette}>{children}</CutWindow>
    </View>
  );
}

export default function HadithPlays({ told, title, source, onWatch, palette }: { told: Told; title: string; source: string; onWatch: () => void; palette: Palette }) {
  const feed = useContext(FeedWindowContext)!;
  const { box, onMove, sight } = useInView(feed);
  const [font, setFont] = useState<string>();
  const done = useRef(false);
  const frame = useRef<FrameHandle>(null);
  const still = useReducedMotion();
  const film = useFilmBox();
  const here = useLatest(sight === 'here');
  const on = sight !== 'away';
  const send = (type: string) => frame.current?.send({ type });
  useOnChange([on], () => {
    done.current = false;
    if (on) parts().then(loaded => setFont(loaded.font));
  });
  useOnChange([sight], () => {
    if (sight !== 'here') send('pause');
    else if (done.current) { done.current = false; send('restart'); }
    else send('resume');
  });
  const html = useMemo(() => (!on || font === undefined ? null : hadithVideoPage({
    film: hadithFilm(told, title, source, palette.slots.length), look: hadithLook(palette), speed: FEED_SPEED, live: { width: film.width, height: film.height }, still,
  })(font)), [on, font, told, title, source, palette, still, film.width, film.height]);
  const heard = (text: string) => {
    const said = readStudioMessage(text);
    if (said?.type === 'page' && !here.current) send('pause');
    if (said?.type === 'done') done.current = true;
  };
  return (
    <View ref={box} collapsable={false} onLayout={onMove} style={{ ...film, alignSelf: 'center' }}>
      {html !== null && <VideoFrame ref={frame} html={html} onMessage={heard} />}
      <TapLayer label="شاهد على الشاشة كاملة" onPress={onWatch} />
    </View>
  );
}
