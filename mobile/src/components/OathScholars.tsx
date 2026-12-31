import { View } from 'react-native';
import { oathReadings, readingPassages, scholarName, type OathReading, type OathScholar } from '@shared/quran/oathReadings';
import { surahName } from '@shared/quran/surahNames';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import QuoteBar from '@/ui/QuoteBar';
import Preserved, { type Marks } from '@/ui/Preserved';
import { openAyahPart } from '@/lib/ways';
import type { Palette } from '@/lib/theme';

const chipLabel = (reading: OathReading) => (reading.word ? `${scholarName(reading.scholar)}: ${reading.word}` : scholarName(reading.scholar));

export function OathScholarChips({ surah, palette }: { surah: number; palette: Palette }) {
  const readings = oathReadings(surah);
  if (!readings.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP, paddingTop: 6 }}>
      {readings.map(reading => (
        <Chip key={reading.scholar} small on={false} label={chipLabel(reading)} palette={palette}
          accessibilityLabel={`${chipLabel(reading)}، افتح كلامه في ${surahName(surah)} ١`}
          onPress={() => openAyahPart(`${surah}:1`, 'oath', { scholar: reading.scholar })} />
      ))}
    </View>
  );
}

function Said({ reading, palette }: { reading: OathReading; palette: Palette }) {
  const word = reading.word;
  const marks: Marks | undefined = word ? {
    runs: text => {
      const at = text.indexOf(word);
      return at < 0 ? [{ text }] : [{ text: text.slice(0, at) }, { text: word, mark: 'word' }, { text: text.slice(at + word.length) }].filter(run => run.text);
    },
    looks: { word: { fontWeight: '700' } },
  } : undefined;
  return (
    <>
      {readingPassages(reading).map(words => (
        <QuoteBar key={`${words.book}${words.at}`} palette={palette}>
          <Preserved passage={words} marks={marks} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right', writingDirection: 'rtl' }} />
        </QuoteBar>
      ))}
    </>
  );
}

export const readingOf = (surah: number, scholar: OathScholar) => {
  const readings = oathReadings(surah);
  return readings.find(each => each.scholar === scholar) ?? readings[0];
};

export function OathScholarWords({ surah, scholar, onScholar, palette }: { surah: number; scholar: OathScholar; onScholar: (scholar: OathScholar) => void; palette: Palette }) {
  const readings = oathReadings(surah);
  const reading = readingOf(surah, scholar);
  if (!reading) return null;
  return (
    <View style={{ gap: 8 }}>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP }}>
        {readings.map(each => <Chip key={each.scholar} role="tab" small on={each.scholar === reading.scholar} label={scholarName(each.scholar)} palette={palette} onPress={() => onScholar(each.scholar)} />)}
      </View>
      <Said reading={reading} palette={palette} />
    </View>
  );
}
