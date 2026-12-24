import { useState } from 'react';
import { View } from 'react-native';
import { BookOpen, ChevronDown, ChevronLeft, ChevronUp } from 'lucide-react-native';
import { ayatCount } from '@shared/quran/arabicNumber';
import { placeRuns } from '@shared/quran/branches';
import { spanKeys, storyBySurah, type SurahPart, type ToldStory } from '@shared/quran/prophets/told';
import { surahName } from '@shared/quran/surahNames';
import { Text } from '@/ui/Text';
import Button, { Row } from '@/ui/Button';
import ShareBar from '@/ui/ShareBar';
import SizeEase from '@/ui/SizeEase';
import TapRow from '@/ui/TapRow';
import type { Palette } from '@/lib/theme';
import { openMushaf, openProphetScene } from '@/lib/ways';
import { placeName, SceneAyat } from './SceneText';

function Part({ slug, part: { surah, places, ayat, told }, longest, palette }: { slug: string; part: SurahPart; longest: number; palette: Palette }) {
  const [open, setOpen] = useState(false);
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <View style={{ borderTopWidth: 1, borderColor: `${palette.rule}70` }}>
      <TapRow onPress={() => setOpen(was => !was)} expanded={open} style={{ flexDirection: 'column', justifyContent: 'center', gap: 6, paddingVertical: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
          <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '600' }}>{surahName(surah)}</Text>
          <Text style={{ flex: 1, color: palette.muted, fontSize: 16 }}>{placeRuns(places.flatMap(spanKeys))[0].ayat}</Text>
          <Text style={{ color: palette.muted, fontSize: 16 }}>{ayatCount(ayat)}</Text>
          <View style={{ alignSelf: 'center' }}><Chevron size={18} color={palette.muted} /></View>
        </View>
        <ShareBar share={ayat / longest} colour={palette.accent} />
      </TapRow>
      <SizeEase>
        {open ? (
          <View style={{ paddingBottom: 14, gap: 4 }}>
            {told.map(({ at, ayat: shown }) => (
              <TapRow key={`${at}/${shown[1]}`} role="link" hint="يفتح المشهد" onPress={() => openProphetScene(slug, at)} style={{ alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1 }}><SceneAyat ayat={shown} color={palette.ink} /></View>
                <ChevronLeft size={18} color={palette.muted} />
              </TapRow>
            ))}
            <Row>{places.map(place => (
              <Button key={place[1]} Icon={BookOpen} label={places.length > 1 ? placeName(place) : 'اقرأ في المصحف'} accessibilityLabel={`اقرأ ${placeName(place)} في المصحف`}
                onPress={() => openMushaf(`${surah}:${place[1]}`, undefined, `${surah}:${place[2]}`)} />
            ))}</Row>
          </View>
        ) : null}
      </SizeEase>
    </View>
  );
}

export default function SurahParts({ slug, story, palette }: { slug: string; story: ToldStory; palette: Palette }) {
  const parts = storyBySurah(story);
  const longest = Math.max(...parts.map(part => part.ayat));
  return <View>{parts.map(part => <Part key={part.surah} slug={slug} part={part} longest={longest} palette={palette} />)}</View>;
}
