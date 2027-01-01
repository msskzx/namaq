import { useState } from 'react';
import { View } from 'react-native';
import { Mic, Settings } from 'lucide-react-native';
import Button from '@/ui/Button';
import StopPill from '@/ui/StopPill';
import TapLine from '@/ui/TapLine';
import { Text } from '@/ui/Text';
import VoiceWaves from '@/ui/VoiceWaves';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { openPhoneSettings } from '@/lib/phoneSettings';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { recallShown } from '@/lib/settings';
import type { VoiceRecite } from './useVoiceRecite';
import { DOWNLOAD_LINE, problemText, startingText } from './voiceTexts';

const RECITE = 'سمّع بصوتك';

function Listening({ voice, palette }: { voice: VoiceRecite; palette: Palette }) {
  const text = startingText(voice);
  const loading = voice.downloading !== null;
  return (
    <StopPill name={loading ? 'ألغِ' : 'أوقف'} label={loading ? 'ألغِ التنزيل' : 'أوقف الاستماع'} onPress={voice.toggle}>
      {text ? <Text style={{ color: palette.ink, fontSize: 16 }}>{text}</Text> : <VoiceWaves heard={voice.heard} color={palette.ink} wide />}
    </StopPill>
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
          <TapLine text="المس المربعات لتظهر الآية" label="أظهر الآية" onPress={onShow} hidden={listening} disabled={listening && !spoken} />
        )}
      {voice.available && (listening ? <Listening voice={voice} palette={palette} />
        : voice.problem === 'denied' ? <Button variant="primary" big pill iconFirst Icon={Settings} label="افتح الإعدادات" onPress={openPhoneSettings} />
          : <Button variant="primary" big pill iconFirst Icon={Mic} label={RECITE} onPress={onRecite} />)}
      {first && <Text style={{ ...line, opacity: loads ? 1 : 0 }}>{DOWNLOAD_LINE}</Text>}
    </View>
  );
}
