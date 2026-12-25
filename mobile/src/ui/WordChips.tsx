import { useCopied } from '@/ui/copySlot';
import { View } from 'react-native';
import Chip from '@/ui/Chip';
import type { Palette } from '@/lib/theme';
import { bandTone } from '@/lib/marks';

export default function WordChips({ words, picked, with: along = [], only, onPick, dashed, palette }: { words: string[]; picked?: number; with?: number[];
  only?: readonly number[]; onPick: (word: number) => void; dashed?: number; palette: Palette }) {
  useCopied(() => ({ kind: 'ayah', text: words.join(' ') }));
  return (
    <View accessibilityRole="tablist" accessibilityLabel="كلمات الآية" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: 8 }}>
      {words.map((word, i) => (
        <Chip key={i} role="tab" lit quran dashed={i === dashed && i !== picked} label={word} on={i === picked || along.includes(i)} muted={!!only && !only.includes(i)} band={bandTone(palette, 'word')}
          onPress={only && !only.includes(i) ? undefined : () => onPick(i)} palette={palette} />
      ))}
    </View>
  );
}
