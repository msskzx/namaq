import { BookOpenText } from 'lucide-react-native';
import type { ReaderBookId } from '@shared/bookReader';
import { openBookAt, openBookPage } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import IconButton from '@/ui/IconButton';

// see docs/plans/book-reader.md
export default function OpenInBook({ book, ayah, printed, onClose }: { book: ReaderBookId; onClose?: () => void; palette: Palette } & ({ ayah: string; printed?: never } | { printed: string; ayah?: never })) {
  if (!onClose) return null;
  return (
    <IconButton Icon={BookOpenText} name="في الكتاب" label="اقرأ في الكتاب" role="link" size="small" tone="accent" onPress={() => { onClose(); if (printed) openBookPage(book, printed); else openBookAt(book, ayah!); }} />
  );
}
