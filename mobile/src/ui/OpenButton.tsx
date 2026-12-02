import { ArrowLeft } from 'lucide-react-native';
import Button from '@/ui/Button';
import { useLinked } from '@/lib/linksOff';

export default function OpenButton({ label, what, onPress }: { label: string; what?: string; onPress: () => void; palette?: unknown }) {
  const linked = useLinked();
  if (!linked) return null;
  return <Button pill label={what ? `افتح ${what}` : 'افتح'} Icon={ArrowLeft} accessibilityLabel={label} onPress={onPress} />;
}
