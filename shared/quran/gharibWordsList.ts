import { wordData, gharibData, gharibMarks } from './quranData';
import { gharibPassage, gharibWordList } from './gharib';
import { once } from '../once';

// see docs/plans/word-counts-app.md
export const gharibRows = once(() => gharibWordList(gharibData(), gharibMarks(), wordData()));

export const gharibWordPassage = (at: number) => gharibPassage(gharibData(), at);
