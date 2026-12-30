import { Volume2, VolumeX } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import { useListening } from '@/lib/listen';
import { sceneSounds } from '@/lib/settings';

export default function SoundButton({ of }: { of: string }) {
  const [on, set] = sceneSounds.use();
  const reciting = !!useListening()?.playing;
  const heard = on && !reciting;
  const label = reciting ? `صوت ${of} متوقف أثناء التلاوة` : `${on ? 'أطفئ' : 'شغّل'} صوت ${of}`;
  return <IconButton name="المؤثرات" Icon={heard ? Volume2 : VolumeX} on={heard} disabled={reciting} label={label} onPress={() => set(!on)} />;
}
