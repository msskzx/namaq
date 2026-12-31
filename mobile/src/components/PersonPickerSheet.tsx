import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Sheet from '@/ui/Sheet';
import PersonPickRows from '@/components/tarajim/PersonPickRows';
import { SearchField } from '@/ui/Field';
import { useMoreOnScroll } from '@/lib/hooks/useMoreOnScroll';
import type { Palette } from '@/lib/theme';
import { searchPeople } from '@/lib/tarajim';

export default function PersonPickerSheet({ open, onClose, picked, onPick, palette }: {
  open: boolean; onClose: () => void; picked: string[]; onPick: (slug: string) => void; palette: Palette;
}) {
  const [query, setQuery] = useState('');
  const found = searchPeople(query).filter(person => !picked.includes(person.slug));
  const more = useMoreOnScroll(found.length, `${open}|${query}`);
  const pick = (slug: string) => { onPick(slug); onClose(); setQuery(''); };
  return (
    <Sheet open={open} onClose={onClose} palette={palette} tall title="اختر من التراجم">
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <SearchField palette={palette} label="ابحث في التراجم" placeholder="ابحث باسم أو كنية أو لقب" value={query} onChangeText={setQuery} />
      </View>
      <ScrollView onLayout={more.onLayout} onContentSizeChange={more.onContentSizeChange} onScroll={more.onScroll} scrollEventThrottle={16} style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}>
        <PersonPickRows people={found.slice(0, more.shown)} palette={palette} onPick={pick} />
      </ScrollView>
    </Sheet>
  );
}
