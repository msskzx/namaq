import { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import type { Told } from '@shared/hadith/reportText';
import { drawnReport } from '@shared/stories/story';
import { hadithFilm } from '@shared/video/hadithFilm';
import { hadithVideoPage } from '@shared/video/hadithVideo';
import FullFilm, { type FilmPage } from '@/components/FullFilm';
import HadithVideo from '@/components/HadithVideo';
import { hadithUnit } from '@/lib/hadith';
import { HADITH_ART, hadithLook } from '@/lib/hadithVideo';
import { storyOf } from '@/lib/stories';
import { onPicture, usePalette, type Palette } from '@/lib/theme';
import { back } from '@/lib/ways';
import TopBar from '@/ui/TopBar';

type Film = { told: Told; title: string; source: string };
type Asked = { story?: string; unit?: string; report?: string };

function filmOf({ story: slug, unit: id, report: which }: Asked): Film | undefined {
  const story = slug ? storyOf(slug) : undefined;
  const told = story?.reports[Number(which) || 0];
  if (story && told && drawnReport(told)) return { told, title: story.name, source: told.cite };
  const unit = id ? hadithUnit(id) : undefined;
  const report = unit?.reports.find(each => each.id === which);
  return unit && report?.scenes.length ? { told: { unit, report }, title: unit.bab || unit.book, source: unit.book } : undefined;
}

function HadithFull({ told, title, source, palette }: Film & { palette: Palette }) {
  const page = useCallback<FilmPage>((font, room, still) => hadithVideoPage({
    film: hadithFilm(told, title, source, palette.slots.length), look: hadithLook(palette), speed: 1, live: room, still,
  })(font), [told, title, source, palette]);
  return <FullFilm page={page} title={source} of="الحديث" palette={palette}
    share={(open, onClose) => <HadithVideo told={told} title={title} source={source} open={open} onClose={onClose} palette={palette} />} />;
}

export default function WatchScreen() {
  const palette = onPicture(usePalette(), HADITH_ART);
  const { story, unit, report } = useLocalSearchParams<Asked>();
  const film = useMemo(() => filmOf({ story, unit, report }), [story, unit, report]);
  if (!film) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  return <HadithFull {...film} palette={palette} />;
}
