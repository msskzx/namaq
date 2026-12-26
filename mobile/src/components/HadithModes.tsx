import { MessageSquare, Play, TextAlignEnd, type LucideProps } from 'lucide-react-native';
import type { DrawMode } from '@shared/hadith';
import Button, { Row } from '@/ui/Button';

const FilledPlay = (props: LucideProps) => <Play {...props} fill={props.color} />;

const WAYS = {
  watch: { label: 'شاهد', Icon: FilledPlay },
  drawing: { label: 'حوار', Icon: MessageSquare },
  text: { label: 'النص', Icon: TextAlignEnd },
} as const satisfies Record<DrawMode | 'watch', { label: string; Icon: unknown }>;

export function WayButton({ way, onPress }: { way: keyof typeof WAYS; onPress: () => void }) {
  const { label, Icon } = WAYS[way];
  return <Button pill iconFirst variant={way === 'watch' ? 'primary' : 'outline'} label={label} Icon={Icon} onPress={onPress} />;
}

export default function HadithModes({ mode, onMode, onWatch }: { mode: DrawMode; onMode: (mode: DrawMode) => void; onWatch: () => void }) {
  const other = mode === 'drawing' ? 'text' : 'drawing';
  return (
    <Row>
      <WayButton way="watch" onPress={onWatch} />
      <WayButton way={other} onPress={() => onMode(other)} />
    </Row>
  );
}
