import { useMemo, useState } from 'react';
import type { Told } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { FILM_SPEEDS, hadithFilm } from '@shared/video/hadithFilm';
import { hadithVideoPage } from '@shared/video/hadithVideo';
import Tabs from '@/ui/Tabs';
import { UI_FONT, type Palette } from '@/lib/theme';
import VideoSheet from './VideoSheet';

type Speed = `${(typeof FILM_SPEEDS)[number]}`;
const SPEEDS = FILM_SPEEDS.map(speed => ({ key: `${speed}` as Speed, label: `${num(speed)}×` }));

export default function HadithVideo({ told, title, source, open, onClose, palette }: { told: Told; title: string; source: string; open: boolean; onClose: () => void; palette: Palette }) {
  const [speed, setSpeed] = useState<Speed>('1');
  const page = useMemo(() => (!open ? null : hadithVideoPage({
    film: hadithFilm(told, title, source, palette.slots.length),
    look: { paper: palette.paper, ink: palette.ink, muted: palette.muted, slots: palette.slots, ui: `"${UI_FONT}"` },
    speed: Number(speed),
  })), [open, told, title, source, palette, speed]);
  return <VideoSheet page={page} onClose={onClose} palette={palette}
    top={<Tabs options={SPEEDS} value={speed} onChange={setSpeed} label="سرعة الكلمات" palette={palette} fill />} />;
}
