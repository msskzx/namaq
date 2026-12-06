import { Text } from '@/ui/Text';
import { type Palette } from '@/lib/theme';
import { spelledHeading } from '@shared/lexicon/mukhtar';

export default function RootLetters({ heading, palette }: { heading: string | null; palette: Palette }) {
  if (!heading) return null;
  return (
    <Text accessibilityLabel={`المادة ${heading}`} style={{ color: palette.ink, fontSize: 30, textAlign: 'center', marginBottom: 12 }}>{spelledHeading(heading)}</Text>
  );
}
