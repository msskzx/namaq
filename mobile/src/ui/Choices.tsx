import { View } from 'react-native';
import CheckRow from '@/ui/CheckRow';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

export default function Choices<Id extends string>({ choices, at, palette }: { choices: readonly { id: Id; name: string; line: string; pick: () => void }[]; at: Id | null; palette: Palette }) {
  return (
    <View accessibilityRole="radiogroup">
      {choices.map(({ id, name, line, pick }, i) => (
        <CheckRow key={id} radio on={id === at} onToggle={pick} label={`${name}، ${line}`} tint={palette.accent} rule={i > 0} palette={palette}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>{name}</Text>
            <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text>
          </View>
        </CheckRow>
      ))}
    </View>
  );
}
