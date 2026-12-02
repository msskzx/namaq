import { Tap } from '@/ui/Tap';
import { BookOpenText } from 'lucide-react-native';
import type { ReaderBookId } from '@shared/bookReader';
import { openBookAt, openBookPage } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';

// see docs/plans/book-reader.md
export default function OpenInBook({ book, ayah, printed, onClose, palette }: { book: ReaderBookId; onClose?: () => void; palette: Palette } & ({ ayah: string; printed?: never } | { printed: string; ayah?: never })) {
  const linked = useLinked();
  if (!onClose || !linked) return null;
  return (
    <Tap onPress={() => { onClose(); if (printed) openBookPage(book, printed); else openBookAt(book, ayah!); }} accessibilityRole="link" accessibilityLabel="اقرأ في الكتاب" style={({ pressed }) => ({ width: 34, height: 30, borderRadius: 10, borderWidth: 1, borderColor: palette.accent, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <BookOpenText size={17} color={palette.accent} />
    </Tap>
  );
}
