import { num } from '@shared/quran/arabicNumber';
import { hasAnswers } from '@/lib/quiz';
import { useRun } from '@/lib/soloStore';
import { useAskOver } from '@/ui/ModalBar';

export function useReplaceQuiz(start: () => void) {
  const run = useRun();
  return useAskOver(start, run && hasAnswers(run) ? {
    title: 'لديك اختبار لم تُنهه',
    text: `وصلت فيه إلى السؤال ${num(run.current + 1)} من ${num(run.questions.length)}، وتذهب إجاباتك فيه إن بدأت اختبارًا جديدًا.`,
    stay: 'أبقه', go: 'ابدأ الجديد',
  } : null);
}
