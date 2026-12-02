import { BookOpenText } from 'lucide-react-native';
import type { ReaderBookId } from '@shared/bookReader';
import { openBookAt, openBookPage } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import IconButton from '@/ui/IconButton';
import { useLinked } from '@/lib/linksOff';

// see docs/plans/book-reader.md
export default function OpenInBook({ book, ayah, printed, onClose, lead = false }: { book: ReaderBookId; onClose?: () => void; palette: Palette; lead?: boolean } & ({ ayah: string; printed?: never } | { printed: string; ayah?: never })) {
  const linked = useLinked();
  if (!onClose || !linked) return null;
  const open = () => { onClose(); if (printed) openBookPage(book, printed); else openBookAt(book, ayah!); };
  return lead
    ? <IconButton framed tone="ink" Icon={BookOpenText} name="في الكتاب" label="اقرأ في الكتاب" role="link" onPress={open} />
    : <IconButton Icon={BookOpenText} name="في الكتاب" label="اقرأ في الكتاب" role="link" size="small" tone="accent" onPress={open} />;
}
