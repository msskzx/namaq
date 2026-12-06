import { View } from 'react-native';
import { Clock, Trash2 } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import TapRow from '@/ui/TapRow';
import Button from '@/ui/Button';
import { StandardButton } from '@/ui/IconButton';
import type { Palette } from '@/lib/theme';

export default function RecentSearches({ title, searches, onPick, onForget, onForgetAll, palette }: {
  title: string; searches: string[]; onPick: (search: string) => void; onForget: (search: string) => void; onForgetAll: () => void; palette: Palette;
}) {
  if (!searches.length) return null;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15 }}>{title}</Text>
        <Button variant="plain" Icon={Trash2} label="امسح الكل" accessibilityLabel={`امسح كل ما في «${title}»`} onPress={onForgetAll} />
      </View>
      <Card palette={palette} pad={[0, 12]}>
        {searches.map((search, at) => (
          <View key={search} style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: at ? 1 : 0, borderColor: `${palette.rule}60` }}>
            <TapRow label={`ابحث عن ${search}`} onPress={() => onPick(search)} style={{ flex: 1, alignItems: 'center', gap: 10 }}>
              <Clock size={18} color={palette.muted} />
              <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{search}</Text>
            </TapRow>
            <StandardButton kind="close" label={`احذف «${search}»`} onPress={() => onForget(search)} />
          </View>
        ))}
      </Card>
    </View>
  );
}
