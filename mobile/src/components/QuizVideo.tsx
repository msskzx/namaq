import { useMemo, useState } from 'react';
import { interestOf } from '@shared/interests';
import type { ChoiceQuestion } from '@shared/quiz/choiceKinds';
import type { FeedKind } from '@shared/quiz/feedQuiz';
import { choiceKind } from '@shared/quiz/kinds';
import type { QuizTopic } from '@shared/quiz/settings';
import { num } from '@shared/quran/arabicNumber';
import { FILM_SPEEDS } from '@shared/video/hadithFilm';
import { quizFilm } from '@shared/video/quizFilm';
import { quizVideoPage } from '@shared/video/quizVideo';
import CycleChip from '@/ui/CycleChip';
import { quizLook } from '@/lib/quizVideo';
import { onPicture, type Palette } from '@/lib/theme';
import { QUIZ_FEATURE } from './featureIcons';
import VideoSheet from './VideoSheet';

type Speed = (typeof FILM_SPEEDS)[number];

export default function QuizVideo({ question, open, onClose, palette }: { question: ChoiceQuestion; open: boolean; onClose: () => void; palette: Palette }) {
  const [speed, setSpeed] = useState<Speed>(1);
  const art = QUIZ_FEATURE[question.family as FeedKind];
  const page = useMemo(() => {
    const title = choiceKind(question.family as QuizTopic)?.name ?? '';
    const film = open ? quizFilm(question, title) : null;
    return film && quizVideoPage({
      film,
      head: { title, sub: interestOf(question.family as FeedKind)?.name },
      speed,
      look: quizLook(onPicture(palette, art)),
    });
  }, [open, question, art, palette, speed]);
  return <VideoSheet page={page} art={art} onClose={onClose} palette={palette}
    tools={<CycleChip label={`سرعة الفيديو ${num(speed)}×`} text={`${num(speed)}×`} onPress={() => setSpeed(FILM_SPEEDS[(FILM_SPEEDS.indexOf(speed) + 1) % FILM_SPEEDS.length])} palette={palette} />} />;
}
