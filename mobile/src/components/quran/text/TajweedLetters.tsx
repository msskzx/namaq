import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';
import { tajweedOf, tajweedParts } from '@shared/quran/tajweed';
import type { WordAddress } from '@/lib/hooks/useWordViews';

// see docs/tajweed-colours.md
export default function TajweedLetters({ text, place, palette }: { text: string; place: WordAddress; palette: Palette }) {
  return tajweedParts(text, tajweedOf(place.key)[place.word]).map((part, at) => (part.rule
    ? <Text key={at} style={{ color: palette.tajweed[part.rule] }}>{part.text}</Text>
    : part.text));
}
