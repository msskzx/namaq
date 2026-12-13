import { BookSearch, Check, Eye, type LucideProps } from 'lucide-react-native';
import CardStrip, { StripHalf } from '@/ui/CardStrip';
import Button from '@/ui/Button';
import { usePalette } from '@/lib/theme';

const SHOW = { Icon: Eye, name: 'أظهر الجواب' } as const;
const CHECK = { Icon: Check, name: 'تحقق' } as const;

export function CheckHalf({ empty, rule, onPress }: { empty: boolean; rule: boolean; onPress: () => void }) {
  const palette = usePalette();
  const { Icon, name } = empty ? SHOW : CHECK;
  return <StripHalf filled={!empty} rule={rule} Icon={Icon} name={name} label={name} color={palette.accent} on={false} onPress={onPress} />;
}

export function CheckButton({ empty, onPress }: { empty: boolean; onPress: () => void }) {
  const { Icon, name } = empty ? SHOW : CHECK;
  return <Button variant={empty ? undefined : 'primary'} Icon={Icon} label={name} onPress={onPress} />;
}

export default function QuizStrip({ hint, onCheck, empty = false, check }: { hint?: { label: string; onPress: () => void }; onCheck?: () => void; empty?: boolean;
  check?: { name: string; Icon: (props: LucideProps) => React.ReactNode } }) {
  const palette = usePalette();
  return (
    <CardStrip label="أدوات السؤال">
      {hint && <StripHalf Icon={BookSearch} name="تلميح" label={hint.label} color={palette.accent} on={false} onPress={hint.onPress} />}
      {onCheck && (check
        ? <StripHalf filled rule={!!hint} Icon={check.Icon} name={check.name} label={check.name} color={palette.accent} on={false} onPress={onCheck} />
        : <CheckHalf empty={empty} rule={!!hint} onPress={onCheck} />)}
    </CardStrip>
  );
}

export const QUESTION_PAGE = { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 };
