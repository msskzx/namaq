import { View } from 'react-native';
import { ChevronLeft, type LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import type { Palette } from '@/lib/theme';

export default function PickRow({ title, Icon, line, rule = false, onPress, palette }: { title: string; Icon?: (props: LucideProps) => React.ReactNode; line?: string; rule?: boolean; onPress: () => void; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={line ? `${title}، ${line}` : title}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, borderTopWidth: rule ? 1 : 0, borderColor: palette.rule }}>
      {Icon && <Icon size={20} color={palette.ink} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{title}</Text>
        {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </Tap>
  );
}
