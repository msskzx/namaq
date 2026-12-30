import { View } from 'react-native';
import { FEED_QUIZ_NAMES, type FeedKind } from '@shared/quiz/feedQuiz';
import { bareHadith } from '@shared/hadith';
import type { BookPiece } from '@shared/bookText';
import { ForcePalette, onPicture, PAGE_GUTTER, type Palette } from '@/lib/theme';
import PageHead, { WORDS_SHARE } from '@/ui/PageHead';
import { usePageScroll, type usePicturePage } from '@/ui/PicturePage';
import { QuestionMoved } from '@/ui/QuestionScroll';
import { usePageWidth } from '@/ui/column';
import type { PostArt } from '@/ui/headArt';
import { QUIZ_FEATURE } from './featureIcons';
import { QuizPrompt } from './QuizChoice';

type Asked = { family?: string; tree?: unknown; compare?: unknown; promptArabic?: string; promptWords?: readonly BookPiece[] };

const LETTER = 6.6;
const LINES = 2;
const FULL_STOP = /\.$/;
const LAST_NUMBER = / (?=[٠-٩]+$)/;
const titled = (prompt: string) => prompt.replace(FULL_STOP, '').replace(LAST_NUMBER, '\u00a0');

const kindOf = (question: Asked) => (question.tree ? 'BRANCHES' : question.compare ? 'COMPARE' : question.family) as FeedKind;

export const quizArt = (question: Asked): PostArt => QUIZ_FEATURE[kindOf(question)] ?? 'quiz';

function useFitsPicture({ tree, compare, promptArabic = '', promptWords }: Asked) {
  const letters = Math.floor((usePageWidth() * WORDS_SHARE - PAGE_GUTTER) / LETTER / LINES) * LINES;
  return !tree && !compare && !promptWords && !!promptArabic && !/[\n﴿]/.test(promptArabic) && bareHadith(promptArabic).length <= letters;
}

export default function QuizFace({ question, palette }: { question: Asked; palette: Palette }) {
  const fits = useFitsPicture(question);
  const { promptArabic = '', promptWords } = question;
  return (
    <View>
      <View style={{ paddingHorizontal: PAGE_GUTTER }}><PageHead art={quizArt(question)} title={fits ? titled(promptArabic) : FEED_QUIZ_NAMES[kindOf(question)]} palette={palette} /></View>
      {!fits && promptArabic ? <QuizPrompt question={{ promptArabic, promptWords }} palette={palette} /> : null}
    </View>
  );
}

export function FacedQuestion({ id, pages, plain, question, children }: { id: string; pages: ReturnType<typeof usePicturePage>['pages']; plain: Palette; question: Asked; children: (palette: Palette) => React.ReactNode }) {
  const palette = onPicture(plain, quizArt(question));
  return (
    <ForcePalette value={palette}>
      <QuestionMoved.Provider value={usePageScroll(pages, id)}>
        <View style={{ flex: 1, backgroundColor: palette.paper }}>{children(palette)}</View>
      </QuestionMoved.Provider>
    </ForcePalette>
  );
}
