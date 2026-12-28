import { Network, TextAlignEnd } from 'lucide-react-native';
import type { DrawingOrText } from '@shared/drawingText';
import Button from '@/ui/Button';

export default function DrawingSwap({ value, onChange }: { value: DrawingOrText; onChange: (value: DrawingOrText) => void }) {
  return value === 'drawing'
    ? <Button pill iconFirst label="النص" Icon={TextAlignEnd} onPress={() => onChange('text')} />
    : <Button pill iconFirst label="الرسم" Icon={Network} onPress={() => onChange('drawing')} />;
}
