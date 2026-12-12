import { useSyncExternalStore } from 'react';
import { Bookmark } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import { readBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { feedSaveId } from '@shared/savedIds';
import type { ListKind } from '@shared/homeFeed';

export type Saves = { kind: ListKind; item: string; text: string };

export default function SaveButton({ saves: { kind, item, text } }: { saves: Saves }) {
  const id = feedSaveId(kind, item);
  const on = useSyncExternalStore(subscribeBookmarks, readBookmarks).some(item => item.id === id);
  return <IconButton name={on ? 'محفوظة' : 'احفظ'} Icon={Bookmark} label={on ? 'أزلها من المحفوظات' : 'احفظ البطاقة'} on={on} fill onPress={() => toggleBookmark({ id, text, href: '' })} />;
}
