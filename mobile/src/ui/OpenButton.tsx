import { ArrowLeft } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';

export default function OpenButton({ label, what, onPress }: { label: string; what?: string; onPress: () => void; palette?: unknown }) {
  return <IconButton framed tone="ink" Icon={ArrowLeft} name={what ? `افتح ${what}` : 'افتح'} label={label} onPress={onPress} />;
}
