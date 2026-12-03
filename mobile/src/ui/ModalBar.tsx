import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SHADE, usePalette } from '@/lib/theme';
import { Text } from '@/ui/Text';
import Button, { Row } from '@/ui/Button';

export type ModalEnd = 'إنهاء' | 'إلغاء';

export const LEAVE_QUESTION = 'هل تريد الخروج؟';

export function useLeave(leave: () => void, loses: string | null) {
  const [asking, setAsking] = useState(false);
  const ask = () => { if (loses) setAsking(true); else leave(); };
  const prompt = asking && loses ? <LeaveAsk loses={loses} onStay={() => setAsking(false)} onLeave={() => { setAsking(false); leave(); }} /> : null;
  return { ask, prompt };
}

export function LeaveAsk({ loses, onStay, onLeave }: { loses: string; onStay: () => void; onLeave: () => void }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'flex-end' }}>
      <Pressable accessibilityLabel="ابقَ" onPress={onStay} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: SHADE.scrim }} />
      <View style={{ direction: 'rtl', backgroundColor: palette.paper, borderTopWidth: 1, borderColor: palette.rule, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, paddingBottom: insets.bottom + 16, gap: 12 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{LEAVE_QUESTION}</Text>
        <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 24, textAlign: 'right' }}>{loses}</Text>
        <Row>
          <Button variant="primary" label="ابقَ" onPress={onStay} />
          <Button label="اخرج" onPress={onLeave} />
        </Row>
      </View>
    </View>
  );
}

export default function ModalBar({ title, middle, end, onEnd }: { title?: string; middle?: React.ReactNode; end: ModalEnd; onEnd: () => void }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, height: insets.top + 52, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderColor: palette.rule, backgroundColor: palette.paper }}>
      {title ? <Text accessibilityRole="header" numberOfLines={1} style={{ flexShrink: middle ? 0 : 1, flexGrow: middle ? 0 : 1, color: palette.ink, fontSize: 16, fontWeight: '600', textAlign: 'right' }}>{title}</Text> : null}
      {middle ? <View style={{ flex: 1, minWidth: 0 }}>{middle}</View> : null}
      <Button variant="plain" label={end} onPress={onEnd} />
    </View>
  );
}
