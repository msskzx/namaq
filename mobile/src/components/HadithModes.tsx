import { MessageSquare, Play, TextAlignEnd, type LucideProps } from 'lucide-react-native';
import type { StoryMode } from '@shared/hadith';
import Button, { Row } from '@/ui/Button';

const FilledPlay = (props: LucideProps) => <Play {...props} fill={props.color} />;

const WAYS = [
  { key: 'studio', label: 'شاهد', Icon: FilledPlay },
  { key: 'drawing', label: 'حوار', Icon: MessageSquare },
  { key: 'text', label: 'النص', Icon: TextAlignEnd },
] as const satisfies readonly { key: StoryMode; label: string; Icon: unknown }[];

export default function HadithModes({ mode, onMode }: { mode: StoryMode; onMode: (mode: StoryMode) => void }) {
  return (
    <Row>
      {WAYS.filter(way => way.key !== mode).map(({ key, label, Icon }) => (
        <Button key={key} pill iconFirst variant={key === 'studio' ? 'primary' : 'outline'} label={label} Icon={Icon} onPress={() => onMode(key)} />
      ))}
    </Row>
  );
}
