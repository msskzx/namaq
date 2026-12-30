import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { OATH_QUOTES, citesOf, type OathBy, type OathOn } from '@shared/quran/oathSources';
import { buildOaths, oathPlace, type OathView } from '@shared/quran/oaths';
import { editionsOf, mushafSource } from '@shared/quiz/sources';
import OathWords from '@/components/OathWords';
import AyahPlace from '@/components/quran/text/AyahPlace';
import { FEATURE_ICON } from '@/components/featureIcons';
import { ayahMushafWords } from '@/lib/mushaf';
import { readAyah } from '@/lib/openReader';
import type { Palette } from '@/lib/theme';
import { CARD_PAD } from '@/ui/Card';
import { SharedCard } from '@/ui/CardShare';
import IconButton from '@/ui/IconButton';
import { sourcesOf } from '@/ui/SourceLine';
import { Text } from '@/ui/Text';
import type { HeadArt } from '@/ui/headArt';

export const OATH_ART: Record<OathOn, HeadArt> = { tawhid: 'oath_tawhid', quran: 'oath_quran', rasul: 'oath_rasul', jaza: 'oath_jaza', insan: 'oath_insan', unnamed: 'oath_other' };
export const OATH_BY_ART: Record<OathBy, HeadArt> = { self: 'oath_by_self', speech: 'oath_by_speech', act: 'oath_by_act', prophet: 'oath_by_prophet', made: 'oath_by_made' };
export const UNPLACED_TITLE = 'أقسام أخرى';
export const OATHS_BUILT = { allah: buildOaths('allah', ayahMushafWords), others: buildOaths('others', ayahMushafWords) };

export default function OathCard({ oath, palette }: { oath: OathView; palette: Palette }) {
  const place = oathPlace(oath, num);
  const quotes = OATH_QUOTES[oath.id];
  return (
    <SharedCard palette={palette} pad={0} clip bleed source={[...(quotes ? [{ line: citesOf(quotes), quotes, editions: editionsOf(quotes) }] : []), ...sourcesOf([mushafSource(oath.id)])]}
      whole={<IconButton name="المصحف" Icon={FEATURE_ICON.mushaf} label={`افتح ${place} في المصحف`} onPress={() => readAyah(oath.id)} />}
      shareLabel={`شارك ${place}`} saves={{ kind: 'oath', item: oath.id, text: place }}>
      <AyahPlace keys={oath.lines.map(line => `${oath.surah}:${line.ayah}`)} palette={palette} />
      <View style={{ paddingHorizontal: CARD_PAD, paddingVertical: 6 }}>
        {oath.who && <Text style={{ color: palette.muted, fontSize: 14 }}>{oath.who}</Text>}
        <OathWords oath={oath} palette={palette} />
      </View>
    </SharedCard>
  );
}
