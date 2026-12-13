import { BookSearch, Check } from 'lucide-react-native';
import CardStrip, { StripHalf } from '@/ui/CardStrip';
import { usePalette } from '@/lib/theme';

export default function QuizStrip({ hint, onCheck }: { hint?: { label: string; onPress: () => void }; onCheck?: () => void }) {
  const palette = usePalette();
  return (
    <CardStrip label="أدوات السؤال">
      {hint && <StripHalf Icon={BookSearch} name="تلميح" label={hint.label} color={palette.accent} on={false} onPress={hint.onPress} />}
      {onCheck && <StripHalf filled rule={!!hint} Icon={Check} name="تحقق" label="تحقق" color={palette.accent} on={false} onPress={onCheck} />}
    </CardStrip>
  );
}

export const QUESTION_PAGE = { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 };
