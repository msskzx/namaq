import { ArrowLeft } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import { useLinked } from '@/lib/linksOff';

export default function OpenButton({ label, what, onPress }: { label: string; what?: string; onPress: () => void; palette?: unknown }) {
  const linked = useLinked();
  if (!linked) return null;
  return <IconButton framed tone="ink" Icon={ArrowLeft} name={what ? `افتح ${what}` : 'افتح'} label={label} onPress={onPress} />;
}
