import { Volume2, VolumeX } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import { sceneSounds } from '@/lib/settings';

export default function SoundButton({ of }: { of: string }) {
  const [on, set] = sceneSounds.use();
  return <IconButton name="المؤثرات" Icon={on ? Volume2 : VolumeX} on={on} label={`${on ? 'أطفئ' : 'شغّل'} صوت ${of}`} onPress={() => set(!on)} />;
}
