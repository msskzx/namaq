import { useMemo } from 'react';
import { num } from '@shared/quran/arabicNumber';
import { placeOf } from '@shared/sahih';
import { babWords, openingWords, reportMatch } from '@shared/hadith/reportText';
import { isTypedNumber, type BabHit, type ReportHit } from '@/lib/hadithSearch';
import { sahihIndex, useLinkedHadith } from '@/lib/sahih';
import { openBab, openSahih } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { bandTone } from '@/lib/marks';
import Card from '@/ui/Card';
import Preserved from '@/ui/Preserved';
import { Text } from '@/ui/Text';

export function ReportCard({ hit, query, palette, onPick }: { hit: ReportHit | BabHit; query: string; palette: Palette; onPick?: () => void }) {
  const book = sahihIndex(hit.book);
  const bab = 'kitab' in hit ? hit : undefined;
  const kitab = bab ? book.kitabs.find(each => each.n === bab.kitab) : placeOf(book, hit.n)?.kitab;
  const title = bab && kitab?.babs[bab.bab]?.title;
  const hadith = useLinkedHadith(hit.book, bab ? NaN : hit.n);
  const part = hit.part ?? 0;
  const byWords = !bab && !isTypedNumber(query);
  const found = useMemo(() => hadith && byWords ? reportMatch(book.slug, hadith.n, hadith.routes[part], query) : undefined, [book.slug, hadith, part, query, byWords]);
  const words = title && bab ? babWords(hit.book, bab.kitab, title) : hadith ? found?.preview ?? openingWords(hit.book, hadith) : undefined;
  const open = () => {
    onPick?.();
    if (bab && !hit.n) openBab(hit.book, bab.kitab, bab.bab);
    else openSahih(hit.book, hit.n, byWords ? { query, part } : undefined);
  };
  return (
    <Card palette={palette} pad={[10, 14]} gap={4} accessibilityRole="link" onPress={open}>
      <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${book.title}${hit.n ? ` ${num(hit.n)}` : ''}، ${kitab?.title ?? ''}`}</Text>
      {words ? <Preserved inline passage={words} quranOpen={found?.quranOpen} quran={palette.quote} lit={found?.lit} band={bandTone(palette, 'mark')} lines={3} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }} /> : null}
    </Card>
  );
}
