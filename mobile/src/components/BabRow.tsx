import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import type { SahihBab, SahihIndex, SahihKitab } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import { openBab, openSahih } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import Ring from '@/ui/Ring';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';

export const babNumber = (kitab: SahihKitab, at: number) => kitab.babs.slice(0, at + 1).filter(bab => bab.title).length;

const hadithCount = (count: number) => (count === 1 ? 'حديث واحد' : count === 2 ? 'حديثان' : `${num(count)} ${count <= 10 ? 'أحاديث' : 'حديثًا'}`);

function hadithLine(bab: SahihBab) {
  if (!bab.from) return 'ترجمة بلا حديث مسند';
  const count = bab.to - bab.from + 1;
  if (count === 1) return `حديث ${num(bab.from)}`;
  return `${hadithCount(count)} ${num(bab.from)}–${num(bab.to)}`;
}

export default function BabRow({ book, kitab, at, listed, palette }: { book: SahihIndex; kitab: SahihKitab; at: number; listed?: { told?: number }; palette: Palette }) {
  const bab = kitab.babs[at];
  const title = bab.title || 'في أول الكتاب، قبل أول باب';
  return (
    <TapRow role="link" label={title} onPress={() => (listed?.told ? openSahih(book.slug, listed.told) : openBab(book.slug, kitab.n, at))} style={{ gap: 12, paddingVertical: 10 }}>
      {listed ? null : <View style={{ marginTop: 3 }}>
        <Ring tone={palette.rule} size={32} palette={palette}><Text style={{ color: palette.muted, fontSize: 14 }}>{bab.title ? num(babNumber(kitab, at)) : ''}</Text></Ring>
      </View>}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: bab.title ? palette.ink : palette.muted, fontSize: 18, lineHeight: 31, textAlign: 'right' }}>{title}</Text>
        <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{listed ? hadithCount(listed.told ? 1 : bab.to - bab.from + 1) : hadithLine(bab)}</Text>
      </View>
      {listed ? <ChevronLeft size={18} color={palette.muted} style={{ alignSelf: 'center' }} /> : null}
    </TapRow>
  );
}
