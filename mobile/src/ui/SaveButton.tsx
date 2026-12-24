import { useSyncExternalStore } from 'react';
import { Bookmark } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import { readBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { saveId, type SaveKind } from '@shared/savedIds';

export type Saves = { kind: SaveKind; item: string; text: string };

export function useSave({ kind, item, text }: Saves) {
  const id = saveId(kind, item);
  const on = useSyncExternalStore(subscribeBookmarks, readBookmarks).some(item => item.id === id);
  return { on, name: on ? 'محفوظة' : 'احفظ', label: on ? 'أزلها من المحفوظات' : 'احفظ البطاقة', Icon: Bookmark, onPress: () => toggleBookmark({ id, text, href: '' }) };
}

export default function SaveButton({ saves }: { saves: Saves }) {
  return <IconButton {...useSave(saves)} fill />;
}
