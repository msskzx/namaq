import { useContext, useRef, useState } from 'react';
import { Modal, Platform, Pressable, View } from 'react-native';
import { ChevronsLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALL_ORIENTATIONS } from './column';
import { dark, ForcePalette, ON_PICTURE, SHADE, usePalette } from '@/lib/theme';
import { BarOnPicture } from '@/ui/barOnPicture';
import { Text } from '@/ui/Text';
import Button, { Row } from '@/ui/Button';

export type ModalEnd = 'ترك الاختبار' | 'إنهاء' | 'إلغاء' | 'تخطَّ';

export const LEAVE_QUESTION = 'هل تريد الخروج؟';

export type Ask = { title: string; text: string; stay: string; go: string };

export function useAsk(go: () => void, ask: Ask | null, onStay?: () => void) {
  const [asking, setAsking] = useState(false);
  const request = () => { if (ask) setAsking(true); else go(); };
  const prompt = asking && ask ? <AskSheet ask={ask} onStay={() => { setAsking(false); onStay?.(); }} onGo={() => { setAsking(false); go(); }} /> : null;
  return { ask: request, prompt };
}

export function useAskOver(go: () => void, ask: Ask | null) {
  const [asking, setAsking] = useState(false);
  const agreed = useRef(false);
  const request = () => { if (ask) setAsking(true); else go(); };
  const stay = () => setAsking(false);
  const dismissed = () => { if (agreed.current) { agreed.current = false; go(); } };
  const agree = () => { agreed.current = true; setAsking(false); if (Platform.OS !== 'ios') dismissed(); };
  const prompt = ask ? (
    <Modal visible={asking} transparent animationType="fade" supportedOrientations={[...ALL_ORIENTATIONS]} onRequestClose={stay} onDismiss={dismissed} statusBarTranslucent>
      <AskSheet ask={ask} onStay={stay} onGo={agree} />
    </Modal>
  ) : null;
  return { ask: request, prompt };
}

export const useLeave = (leave: () => void, loses: string | null) =>
  useAsk(leave, loses ? { title: LEAVE_QUESTION, text: loses, stay: 'ابقَ', go: 'اخرج' } : null);

export function AskSheet({ ask, onStay, onGo }: { ask: Ask; onStay: () => void; onGo: () => void }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'flex-end' }}>
      <Pressable accessibilityLabel={ask.stay} onPress={onStay} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: SHADE.scrim }} />
      <View style={{ direction: 'rtl', backgroundColor: palette.paper, borderTopWidth: 1, borderColor: palette.rule, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, paddingBottom: insets.bottom + 16, gap: 12 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{ask.title}</Text>
        <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 24, textAlign: 'right' }}>{ask.text}</Text>
        <Row>
          <Button variant="primary" label={ask.stay} onPress={onStay} />
          <Button label={ask.go} onPress={onGo} />
        </Row>
      </View>
    </View>
  );
}

const PICTURED = { ...dark, ink: ON_PICTURE.ink, muted: ON_PICTURE.ink };

export default function ModalBar({ title, middle, end, onEnd, over = false }: { title?: string; middle?: React.ReactNode; end: ModalEnd | null; onEnd: () => void; over?: boolean }) {
  const plain = usePalette();
  const onPicture = useContext(BarOnPicture);
  const palette = onPicture ? PICTURED : plain;
  const insets = useSafeAreaInsets();
  return (
    <ForcePalette value={palette}>
    <View style={{ ...(over ? { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2 } : null), paddingTop: insets.top, height: insets.top + 52, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderColor: onPicture ? 'transparent' : palette.rule, backgroundColor: onPicture ? 'transparent' : palette.paper }}>
      {title ? <Text accessibilityRole="header" numberOfLines={1} style={{ flexShrink: middle ? 0 : 1, flexGrow: middle ? 0 : 1, color: palette.ink, fontSize: 16, fontWeight: '600', textAlign: 'right' }}>{title}</Text> : null}
      {middle ? <View style={{ flex: 1, minWidth: 0 }}>{middle}</View> : null}
      {end ? <View style={{ marginRight: 'auto' }}><Button variant="plain" label={end} {...(end === 'تخطَّ' ? { Icon: ChevronsLeft, tone: 'muted' } : null)} onPress={onEnd} /></View> : null}
    </View>
    </ForcePalette>
  );
}
