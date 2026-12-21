import { useMemo, useState } from 'react';
import type { Told } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { FILM_SPEEDS, hadithFilm } from '@shared/video/hadithFilm';
import { hadithVideoPage } from '@shared/video/hadithVideo';
import CycleChip from '@/ui/CycleChip';
import { UI_FONT, type Palette } from '@/lib/theme';
import VideoSheet from './VideoSheet';

type Speed = (typeof FILM_SPEEDS)[number];

export default function HadithVideo({ told, title, source, open, onClose, palette, speed: from = 1 }: { told: Told; title: string; source: string; open: boolean; onClose: () => void; palette: Palette; speed?: Speed }) {
  const [speed, setSpeed] = useState<Speed>(from);
  const page = useMemo(() => (!open ? null : hadithVideoPage({
    film: hadithFilm(told, title, source, palette.slots.length),
    look: { paper: palette.paper, ink: palette.ink, muted: palette.muted, slots: palette.slots, ui: `"${UI_FONT}"` },
    speed,
  })), [open, told, title, source, palette, speed]);
  return <VideoSheet page={page} onClose={onClose} palette={palette}
    tools={<CycleChip label={`سرعة الكلمات ${num(speed)}×`} text={`${num(speed)}×`} onPress={() => setSpeed(FILM_SPEEDS[(FILM_SPEEDS.indexOf(speed) + 1) % FILM_SPEEDS.length])} palette={palette} />} />;
}
