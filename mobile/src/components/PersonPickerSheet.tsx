import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Sheet from '@/ui/Sheet';
import Button from '@/ui/Button';
import { SearchField } from '@/ui/Field';
import type { Palette } from '@/lib/theme';
import { personName, searchPeople } from '@/lib/tarajim';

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
      <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}>
        {searchPeople(query).filter(p => !picked.includes(p.slug)).map(p => (
          <Button key={p.slug} variant="plain" label={personName(p)} onPress={() => pick(p.slug)} />
        ))}
      </ScrollView>
    </Sheet>
  );
}
