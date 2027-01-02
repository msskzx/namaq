import { useMemo } from 'react';
import { View } from 'react-native';
import { virtueChapters } from '@shared/prophetVirtues';
import { plainText } from '@shared/sahih';
import BabRow from '@/components/BabRow';
import { sahihIndex } from '@/lib/sahih';
import { washOf } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import { openKitab } from '@/lib/ways';
import Empty from '@/ui/Empty';
import OpenButton from '@/ui/OpenButton';
import { Text } from '@/ui/Text';

export default function ProphetVirtues({ query, palette }: { query: string; palette: Palette }) {
  const book = sahihIndex('muslim');
  const { kitab, groups } = useMemo(() => virtueChapters(book), [book]);
  const words = plainText(query).split(' ').filter(Boolean);
  const shown = groups
    .map(group => ({ ...group, chapters: group.chapters.filter(({ bab }) => words.every(word => plainText(kitab.babs[bab].title).includes(word))) }))
    .filter(group => group.chapters.length);
  return (
    <View style={{ gap: 26 }}>
      {shown.length ? null : <Empty text="لا باب فيه هذه الكلمات" palette={palette} />}
      {shown.map(({ name, chapters }, at) => (
        <View key={name}>
          {at ? null : <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>أبواب من صحيح مسلم</Text>}
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 22, lineHeight: 36, fontWeight: '700', textAlign: 'right' }}>{name}</Text>
          {chapters.map(({ bab, told }, i) => (
            <View key={bab} style={{ borderTopWidth: i ? 1 : 0, borderColor: washOf(palette, 'rule') }}>
              <BabRow book={book} kitab={kitab} at={bab} listed={{ told }} palette={palette} />
            </View>
          ))}
        </View>
      ))}
      <View style={{ gap: 8 }}>
        <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 24, textAlign: 'right' }}>الأبواب من كتاب الفضائل في صحيح مسلم، وتراجمها من وضع النووي. وجمعناها تحت هذه العناوين.</Text>
        <View style={{ flexDirection: 'row' }}><OpenButton what="كتاب الفضائل كاملًا" label="افتح كتاب الفضائل كاملًا" onPress={() => openKitab(book.slug, kitab.n)} /></View>
      </View>
    </View>
  );
}
