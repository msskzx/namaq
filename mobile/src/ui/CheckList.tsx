import { View } from 'react-native';
import { Circle, CircleCheck, Pointer } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { StandardButton } from '@/ui/IconButton';
import type { Palette } from '@/lib/theme';

type Item = { label: string; done: boolean; onPress: () => void };

export default function CheckList({ title, closeLabel, onClose, press, items, dim = false, palette }: { title: string; closeLabel: string; onClose: () => void; press: string; items: readonly Item[]; dim?: boolean; palette: Palette }) {
  const count = items.filter(item => item.done).length;
  return (
    <View style={{ borderRadius: 16, opacity: dim ? 0.45 : 1, backgroundColor: palette.card, paddingHorizontal: 14, paddingBottom: 6, marginTop: 8, marginBottom: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, lineHeight: 30, fontWeight: '700' }}>{title}</Text>
        <Text style={{ flex: 1, color: palette.muted, fontSize: 14, textAlign: 'right' }}>{count ? `${num(count)} من ${num(items.length)}` : ''}</Text>
        <View style={{ marginLeft: -12 }}><StandardButton kind="close" label={closeLabel} onPress={onClose} /></View>
      </View>
      {items.map(({ label, done, onPress }) => (
        <Tap key={label} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}، ${done ? 'تم' : press}`}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, opacity: pressed ? 0.7 : 1 })}>
          {done ? <CircleCheck size={24} color={palette.green} /> : <Circle size={24} color={palette.muted} />}
          <Text style={{ flex: 1, color: done ? palette.muted : palette.ink, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{label}</Text>
          {!done && <>
            <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 24 }}>{press}</Text>
            <Pointer size={18} color={palette.muted} style={{ marginRight: -6 }} />
          </>}
        </Tap>
      ))}
    </View>
  );
}
