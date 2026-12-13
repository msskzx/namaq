import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Sheet from '@/ui/Sheet';
import { PersonPickRows } from '@/components/tarajim/PersonRows';
import { SearchField } from '@/ui/Field';
import type { Palette } from '@/lib/theme';
import { searchPeople } from '@/lib/tarajim';

export default function PersonPickerSheet({ open, onClose, picked, onPick, palette }: {
  open: boolean; onClose: () => void; picked: string[]; onPick: (slug: string) => void; palette: Palette;
}) {
  const [query, setQuery] = useState('');
  const pick = (slug: string) => { onPick(slug); onClose(); setQuery(''); };
  return (
    <Sheet open={open} onClose={onClose} palette={palette} tall>
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <SearchField palette={palette} label="ابحث في التراجم" placeholder="ابحث باسم أو كنية أو لقب" value={query} onChangeText={setQuery} />
      </View>
      <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}>
        <PersonPickRows people={searchPeople(query).filter(p => !picked.includes(p.slug))} palette={palette} onPick={pick} />
      </ScrollView>
    </Sheet>
  );
}
