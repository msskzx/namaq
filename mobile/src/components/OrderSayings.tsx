import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { sayingSource, sayingWords, type OrderSaying } from '@shared/quran/orderViews';
import { babWords, routeWords } from '@shared/hadith/reportText';
import { placeOf } from '@shared/sahih';
import { sahihIndex, useLinkedHadiths, useSahihSection } from '@/lib/sahih';
import type { Palette } from '@/lib/theme';
import { openSahih } from '@/lib/ways';
import { SahihWords } from '@/components/Sahih';
import Preserved from '@/ui/Preserved';
import QuoteBar from '@/ui/QuoteBar';
import SourceLine from '@/ui/SourceLine';
import SwipeCards from '@/ui/SwipeCards';
import { Text } from '@/ui/Text';

export const JIBRIL_HADITHS = [4997, 4998];

const words = (palette: Palette) => ({ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' as const, writingDirection: 'rtl' as const });

export function OrderScholar({ saying, palette }: { saying: OrderSaying; palette: Palette }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>
        {saying.name}{saying.via ? <Text style={{ color: palette.muted, fontSize: 14, fontWeight: '400' }}>{`، ${saying.via}`}</Text> : null}
      </Text>
      <QuoteBar palette={palette}><Text style={words(palette)}>«<Preserved passage={sayingWords(saying)} cut={saying.cut} quran={palette.quote} style={words(palette)} />»</Text></QuoteBar>
      <SourceLine sources={[sayingSource(saying)]} palette={palette} />
    </View>
  );
}

export function JibrilReview({ palette }: { palette: Palette }) {
  const book = sahihIndex('bukhari');
  const place = placeOf(book, JIBRIL_HADITHS[0]);
  const kitab = place?.kitab;
  const bab = kitab && place.bab ? kitab.babs.indexOf(place.bab) : 0;
  const section = useSahihSection('bukhari', kitab?.n ?? 0, bab);
  const hadiths = useLinkedHadiths('bukhari', JIBRIL_HADITHS);
  return (
    <View style={{ gap: 12 }}>
      {place?.bab && section ? (
        <View style={{ gap: 2 }}>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{`${book.title}، ${place.kitab.title}`}</Text>
          <QuoteBar palette={palette}><Preserved passage={babWords('bukhari', place.kitab.n, `${place.bab.title} ${section.said}`.trim())} quran={palette.quote} style={words(palette)} /></QuoteBar>
        </View>
      ) : null}
      {hadiths?.length ? (
        <SwipeCards data={hadiths} keyOf={hadith => String(hadith.n)} label={hadith => `${book.title} ${num(hadith.n)}`} palette={palette} onPress={hadith => openSahih('bukhari', hadith.n)}
          head={hadith => <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right', paddingHorizontal: 16, paddingTop: 12 }}>{`${book.title} ${num(hadith.n)}`}</Text>}
          body={hadith => <SahihWords {...routeWords('bukhari', hadith.n, hadith.routes[0])} touching palette={palette} selectable={false} />} />
      ) : null}
    </View>
  );
}
