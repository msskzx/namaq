import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { volumeLabel } from '@shared/tarajim';
import type { TarjamaPage } from '@shared/tarjamaText';
import { sourceById } from '@shared/sources';
import type { QuizSource } from '@shared/quiz/sources';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { useTarjama } from '@/lib/tarjama';
import type { Palette } from '@/lib/theme';

const CARD_LINES = 9;
const CARD_PAGES = 2;
const words = (palette: Palette) => ({ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' as const, writingDirection: 'rtl' as const });

export const pageName = (page: Pick<TarjamaPage, 'volume' | 'page'>) => {
  const { book, part } = volumeLabel(page.volume);
  return `${book} ${part !== undefined ? `${num(part)}/` : ''}${num(page.page)}`;
};

const siyar = sourceById('siyar')!;

export function tarjamaSource(entry: { volume: number; from: string; to: string }, last?: number): QuizSource {
  const { book, part } = volumeLabel(entry.volume);
  const end = last ?? Number(entry.to);
  const at = `${part !== undefined ? `${num(part)}/` : ''}${num(Number(entry.from))}${end > Number(entry.from) ? `–${num(end)}` : ''}`;
  return { book, author: 'الذهبي', at, url: siyar.link.url, ...(siyar.edition && { edition: siyar.edition }) };
}

export function TarjamaCard({ slug, palette }: { slug: string; palette: Palette }) {
  const pages = useTarjama(slug);
  if (!pages) return null;
  return <Preserved passage={pages.slice(0, CARD_PAGES).map(page => page.words)} quran={palette.quote} lines={CARD_LINES} style={words(palette)} />;
}

export function TarjamaWhole({ slug, palette }: { slug: string; palette: Palette }) {
  const pages = useTarjama(slug);
  if (!pages) return null;
  return (
    <View style={{ gap: 12 }}>
      {pages.map(page => (
        <View key={page.page} style={{ gap: 6 }}>
          <Preserved passage={page.words} quran={palette.quote} style={words(palette)} />
          <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center' }}>{pageName(page)}</Text>
        </View>
      ))}
    </View>
  );
}
