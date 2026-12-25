import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { ayahText } from '@/lib/mushaf';
import { shareCard, shareCardLater } from '@/lib/shareImage';
import { CopyWords } from '@/ui/copySlot';
import type { Palette } from '@/lib/theme';
import Card, { CARD_PAD } from '@/ui/Card';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import AyahPlace from '@/components/quran/text/AyahPlace';

export default function AyahShare({ ayahKey, note, palette, width }: { ayahKey: string; note?: string; palette: Palette; width: number }) {
  return (
    <Card palette={palette} pad={0} clip style={{ width }}>
      <AyahPlace keys={[ayahKey]} read="none" palette={palette} />
      <View style={{ padding: CARD_PAD, gap: 6 }}>
        <AyahFlow color={palette.ink} menu={false}><AyahWords>{ayahText(ayahKey)}</AyahWords></AyahFlow>
        {note ? <View style={{ paddingTop: 8, borderTopWidth: 1, borderColor: palette.rule }}>
          <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{note}</Text>
          <CopyWords>{note}</CopyWords>
        </View> : null}
      </View>
    </Card>
  );
}

export const shareAyah = (ayahKey: string, palette: Palette, note?: string, later = false) => (later ? shareCardLater : shareCard)({
  palette,
  content: width => <AyahShare ayahKey={ayahKey} note={note} palette={palette} width={width} />,
});
