import { useRef, useState, type ComponentRef } from 'react';
import { Image, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import type { ChoiceQuestion } from '@shared/quiz/choiceKinds';
import { reportError } from '@shared/errors';
import { CardPicture } from '@/ui/CardShare';
import { logoUrl } from '@/lib/logo';
import { quizVideoPage, type QuizShot } from '@/lib/quizVideo';
import { UI_FONT, type Palette } from '@/lib/theme';
import { useLater } from '@/lib/hooks/useLater';
import { useLatestRun } from '@/lib/hooks/useLatestRun';
import { useOnChange } from '@/lib/hooks/useOnChange';
import QuizChoice, { QuizPrompt } from './QuizChoice';
import VideoSheet from './VideoSheet';

const SHOT_WIDTH = 360;

type Frame = ComponentRef<typeof View>;

export default function QuizVideo({ question, open, onClose, palette }: { question: ChoiceQuestion; open: boolean; onClose: () => void; palette: Palette }) {
  const asked = useRef<Frame>(null);
  const answered = useRef<Frame>(null);
  const [laid, setLaid] = useState<{ asked?: { width: number; height: number }; answered?: { width: number; height: number } }>({});
  const [page, setPage] = useState<((font: string) => string) | null>(null);
  const capture = useLater();
  const begin = useLatestRun();
  const ready = open && !!laid.asked && !!laid.answered;
  useOnChange([open], () => { setLaid({}); setPage(null); });
  useOnChange([ready], () => {
    const live = begin();
    if (!ready) { capture.cancel(); return; }
    capture.after(120, () => {
      if (!asked.current || !answered.current) return;
      const shoot = (frame: Frame): Promise<QuizShot> => captureRef(frame, { format: 'png', result: 'data-uri' })
        .then(uri => new Promise<QuizShot>((resolve, reject) => Image.getSize(uri, (width, height) => resolve({ uri, width, height }), reject)));
      Promise.all([shoot(asked.current), shoot(answered.current)])
        .then(([question, answer]) => {
          if (!live()) return;
          setPage(() => quizVideoPage({ question, answer, look: { paper: palette.paper, ink: palette.ink, muted: palette.muted, rule: palette.rule, ui: `"${UI_FONT}"`, logo: logoUrl(palette.ink) } }));
        }, error => { reportError('video: quiz pictures', error); if (live()) onClose(); });
    });
  });
  const shot = (picked: string | undefined, ref: React.RefObject<Frame | null>, key: 'asked' | 'answered') => (
    <View ref={ref} collapsable={false} style={{ width: SHOT_WIDTH, backgroundColor: palette.paper, direction: 'rtl' }}
      onLayout={event => { const { width, height } = event.nativeEvent.layout; if (width && height) setLaid(now => ({ ...now, [key]: { width, height } })); }}>
      <CardPicture width={SHOT_WIDTH} palette={palette}>
        <QuizChoice question={question} picked={picked} shown={false} palette={palette} scroll={false} header={<QuizPrompt question={question} palette={palette} />} />
      </CardPicture>
    </View>
  );
  return (
    <>
      {open && !page && (
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: -10 * SHOT_WIDTH, gap: 20 }}>
          {shot(undefined, asked, 'asked')}
          {shot(question.correctAnswer, answered, 'answered')}
        </View>
      )}
      <VideoSheet page={open ? page : null} onClose={onClose} palette={palette} />
    </>
  );
}
