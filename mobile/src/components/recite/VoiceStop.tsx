import StopPill from '@/ui/StopPill';
import { Text } from '@/ui/Text';
import VoiceWaves from '@/ui/VoiceWaves';
import type { Palette } from '@/lib/theme';
import type { VoiceRecite } from './useVoiceRecite';
import { startingText } from './voiceTexts';

export default function VoiceStop({ voice, small = false, palette }: { voice: VoiceRecite; small?: boolean; palette: Palette }) {
  const text = startingText(voice);
  const loading = voice.downloading !== null;
  return (
    <StopPill small={small} name={loading ? 'ألغِ' : 'أوقف'} label={loading ? 'ألغِ التنزيل' : 'أوقف الاستماع'} onPress={voice.toggle}>
      {text ? <Text style={{ color: palette.ink, fontSize: small ? 14 : 16 }}>{text}</Text> : <VoiceWaves heard={voice.heard} color={palette.ink} length={small ? 'middle' : 'long'} />}
    </StopPill>
  );
}
