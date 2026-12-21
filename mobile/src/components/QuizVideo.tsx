import { useMemo, useState } from 'react';
import type { ChoiceQuestion } from '@shared/quiz/choiceKinds';
import { choiceKind } from '@shared/quiz/kinds';
import type { QuizTopic } from '@shared/quiz/settings';
import { num } from '@shared/quran/arabicNumber';
import { FILM_SPEEDS } from '@shared/video/hadithFilm';
import { quizFilm } from '@shared/video/quizFilm';
import { quizVideoPage } from '@shared/video/quizVideo';
import CycleChip from '@/ui/CycleChip';
import { quizLook } from '@/lib/quizVideo';
import type { Palette } from '@/lib/theme';
import VideoSheet from './VideoSheet';

type Speed = (typeof FILM_SPEEDS)[number];

export default function QuizVideo({ question, open, onClose, palette }: { question: ChoiceQuestion; open: boolean; onClose: () => void; palette: Palette }) {
  const [speed, setSpeed] = useState<Speed>(1);
  const page = useMemo(() => {
    const film = open ? quizFilm(question, choiceKind(question.family as QuizTopic)?.name ?? '') : null;
    return film && quizVideoPage({
      film,
      speed,
      look: quizLook(palette),
    });
  }, [open, question, palette, speed]);
  return <VideoSheet page={page} onClose={onClose} palette={palette}
    tools={<CycleChip label={`سرعة الفيديو ${num(speed)}×`} text={`${num(speed)}×`} onPress={() => setSpeed(FILM_SPEEDS[(FILM_SPEEDS.indexOf(speed) + 1) % FILM_SPEEDS.length])} palette={palette} />} />;
}
