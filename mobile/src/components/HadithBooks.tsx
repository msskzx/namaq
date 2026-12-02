import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import type { BookBox } from '@shared/hadith';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import { MIN_TAP } from '@/ui/tapSize';
import type { Palette } from '@/lib/theme';
import { isSahihSlug } from '@/lib/sahih';

export const recordRoute = (box: BookBox) => {
  const [book, n] = box.key.split(':');
  return isSahihSlug(book) && n ? { pathname: '/hadith-sahih' as const, params: { book, n } } : undefined;
};

export const bookPlace = (box: Pick<BookBox, 'name' | 'number'>) => (box.number ? `${box.name} ${num(box.number)}` : box.name);

export default function HadithBooks({ boxes, namer, citedIn, here, onOpen, palette }: {
  boxes: BookBox[]; namer: string; citedIn?: string; here?: string[]; onOpen?: (box: BookBox) => void; palette: Palette;
}) {
  const notes = (box: BookBox) => (here?.includes(box.key) ? ['هذا الحديث'] : []);
  const said = (box: BookBox) => [bookPlace(box), ...notes(box)].join('، ');
  const opens = (box: BookBox) => !!onOpen && !here?.includes(box.key) && isSahihSlug(box.key.split(':')[0]);
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`الكتب التي ذكرها ${namer}${citedIn ? ` في ${citedIn}` : ''}، ومواضع الحديث فيها`}</Text>
      <View accessible={!onOpen} accessibilityLabel={onOpen ? undefined : boxes.map(said).join('؛ ')}>
        {boxes.map((box, i) => {
          const line = (
            <>
              <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{bookPlace(box)}</Text>
              {notes(box).length ? <Text style={{ flexShrink: 1, color: palette.muted, fontSize: 13.5, textAlign: 'left' }}>{notes(box).join(' · ')}</Text> : null}
            </>
          );
          const style = { alignItems: 'center' as const, gap: 10, paddingVertical: 8, ...(i === 0 ? {} : { borderTopWidth: 1, borderColor: `${palette.rule}70` }) };
          return opens(box) ? (
            <TapRow key={box.key} onPress={() => onOpen!(box)} role="link" label={said(box)} style={style}>
              {line}
              <ChevronLeft size={18} color={palette.muted} />
            </TapRow>
          ) : (
            <View key={box.key} accessible={!!onOpen} accessibilityLabel={onOpen ? said(box) : undefined} style={{ flexDirection: 'row', minHeight: MIN_TAP, ...style }}>{line}</View>
          );
        })}
      </View>
    </View>
  );
}
