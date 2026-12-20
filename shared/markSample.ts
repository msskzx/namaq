import { likeness, type Likeness } from './quran/wordMatch';
import { MARK_SAMPLE } from './viewPreview';

export const markSampleKinds = (): (Likeness | undefined)[] => MARK_SAMPLE.words.map((word, at) => {
  const pair = MARK_SAMPLE.shared.find(([own]) => own === at);
  return pair ? likeness([word, MARK_SAMPLE.sister.words[pair[1]]]) : undefined;
});
