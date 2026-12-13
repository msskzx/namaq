import { BookSearch, Check, type LucideProps } from 'lucide-react-native';
import CardStrip, { StripHalf } from '@/ui/CardStrip';
import { usePalette } from '@/lib/theme';

export default function QuizStrip({ hint, onCheck, check = { name: 'تحقق', Icon: Check } }: { hint?: { label: string; onPress: () => void }; onCheck?: () => void;
  check?: { name: string; Icon: (props: LucideProps) => React.ReactNode } }) {
  const palette = usePalette();
  return (
    <CardStrip label="أدوات السؤال">
      {hint && <StripHalf Icon={BookSearch} name="تلميح" label={hint.label} color={palette.accent} on={false} onPress={hint.onPress} />}
      {onCheck && <StripHalf filled rule={!!hint} Icon={check.Icon} name={check.name} label={check.name} color={palette.accent} on={false} onPress={onCheck} />}
    </CardStrip>
  );
}

export const QUESTION_PAGE = { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 };
