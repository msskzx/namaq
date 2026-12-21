import { useMemo, useState } from 'react';
import type { ChoiceQuestion } from '@shared/quiz/choiceKinds';
import { choiceKind } from '@shared/quiz/kinds';
import type { QuizTopic } from '@shared/quiz/settings';
import { num } from '@shared/quran/arabicNumber';
import { FILM_SPEEDS } from '@shared/video/hadithFilm';
import { quizFilm } from '@shared/video/quizFilm';
import { quizVideoPage } from '@shared/video/quizVideo';
import Tabs from '@/ui/Tabs';
import { quizLook } from '@/lib/quizVideo';
import type { Palette } from '@/lib/theme';
import VideoSheet from './VideoSheet';

type Speed = `${(typeof FILM_SPEEDS)[number]}`;
const SPEEDS = FILM_SPEEDS.map(speed => ({ key: `${speed}` as Speed, label: `${num(speed)}×` }));

export default function QuizVideo({ question, open, onClose, palette }: { question: ChoiceQuestion; open: boolean; onClose: () => void; palette: Palette }) {
  const [speed, setSpeed] = useState<Speed>('1');
  const page = useMemo(() => {
    const film = open ? quizFilm(question, choiceKind(question.family as QuizTopic)?.name ?? '') : null;
    return film && quizVideoPage({
      film,
      speed: Number(speed),
      look: quizLook(palette),
    });
  }, [open, question, palette, speed]);
  return <VideoSheet page={page} onClose={onClose} palette={palette}
    top={<Tabs options={SPEEDS} value={speed} onChange={setSpeed} label="سرعة الفيديو" palette={palette} fill />} />;
}
