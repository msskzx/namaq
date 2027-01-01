import { useState } from 'react';
import { View } from 'react-native';
import { CircleStop, Mic, Settings } from 'lucide-react-native';
import Button from '@/ui/Button';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import VoiceWaves from '@/ui/VoiceWaves';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { openPhoneSettings } from '@/lib/phoneSettings';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { recallShown } from '@/lib/settings';
import type { VoiceRecite } from './useVoiceRecite';
import { DOWNLOAD_LINE, problemText, startingText } from './voiceTexts';

const RECITE = 'سمّع بصوتك';
const PILL = 50;

function StopPill({ voice, palette }: { voice: VoiceRecite; palette: Palette }) {
  const text = startingText(voice);
  const loading = voice.downloading !== null;
  return (
    <Tap onPress={voice.toggle} accessibilityRole="button" accessibilityLabel={loading ? 'ألغِ التنزيل' : 'أوقف الاستماع'}
      style={({ pressed }) => ({ minHeight: PILL, borderRadius: PILL / 2, borderWidth: 1, borderColor: palette.rule, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, opacity: pressed ? 0.7 : 1 })}>
      <View accessibilityLiveRegion="polite" style={{ flex: 1, alignItems: 'center' }}>
        {text ? <Text style={{ color: palette.ink, fontSize: 16 }}>{text}</Text> : <VoiceWaves heard={voice.heard} color={palette.ink} wide />}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <CircleStop size={22} color={palette.ink} />
        <Text style={{ color: palette.ink, fontSize: 16 }}>{loading ? 'ألغِ' : 'أوقف'}</Text>
      </View>
    </Tap>
  );
}

export default function VoiceRecall({ voice, onRecite, onShow, palette }: { voice: VoiceRecite; onRecite: () => void; onShow: () => void; palette: Palette }) {
  const spoken = useScreenReader();
  const [learned] = useState(recallShown.get);
  const [first] = useState(voice.downloads);
  const listening = voice.on || voice.starting;
  const line = { color: palette.muted, fontSize: 14, textAlign: 'center' } as const;
  const loads = voice.downloads || voice.downloading !== null;
  return (
    <View style={{ paddingHorizontal: PAGE_GUTTER, paddingBottom: 12, gap: 10 }}>
      {voice.problem
        ? <Text accessibilityLiveRegion="polite" style={line}>{problemText(voice.problem, RECITE)}</Text>
        : (!learned || spoken || !voice.available) && (
          <Tap onPress={onShow} disabled={listening && !spoken} accessibilityRole="button" accessibilityLabel="أظهر الآية" style={{ opacity: listening ? 0 : 1 }}>
            <Text style={line}>المس المربعات لتظهر الآية</Text>
          </Tap>
        )}
      {voice.available && (listening ? <StopPill voice={voice} palette={palette} />
        : voice.problem === 'denied' ? <Button variant="primary" big pill iconFirst Icon={Settings} label="افتح الإعدادات" onPress={openPhoneSettings} />
          : <Button variant="primary" big pill iconFirst Icon={Mic} label={RECITE} onPress={onRecite} />)}
      {first && <Text style={{ ...line, opacity: loads ? 1 : 0 }}>{DOWNLOAD_LINE}</Text>}
    </View>
  );
}
