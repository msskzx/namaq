import { View } from 'react-native';
import Chip from '@/ui/Chip';
import type { Palette } from '@/lib/theme';

export default function WordChips({ words, picked, with: along = [], onPick, dashed, palette }: { words: string[]; picked?: number; with?: number[]; onPick: (word: number) => void;
  dashed?: number; palette: Palette }) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel="كلمات الآية" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {words.map((word, i) => (
        <Chip key={i} role="tab" lit quran dashed={i === dashed && i !== picked} label={word} on={i === picked || along.includes(i)} onPress={() => onPick(i)} palette={palette} />
      ))}
    </View>
  );
}
