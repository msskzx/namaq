import { describe, expect, it } from 'vitest';
import { quotedUpTo } from './quotedUpTo';

const words = ['أَئِفۡكًا', 'ءَالِهَةٗ', 'دُونَ', 'ٱللَّهِ', 'تُرِيدُونَ'];
const text = 'قال ﴿إِيَّاكَ نَعْبُدُ﴾ ثم ﴿آلِهَةً دُونَ اللَّهِ تُرِيدُونَ﴾ وبعده كلام';

describe('the text of a paragraph up to its quote of an ayah', () => {
  it('ends with the quote of the ayah, not with an earlier quote', () => {
    expect(quotedUpTo({ text, words: [[1, 4]] }, words)?.text).toBe('قال ﴿إِيَّاكَ نَعْبُدُ﴾ ثم ﴿آلِهَةً دُونَ اللَّهِ تُرِيدُونَ﴾');
  });

  it('is null when no quote holds the words', () => {
    expect(quotedUpTo({ text, words: [[0, 1]] }, ['قُلۡ', 'هُوَ'])).toBeNull();
  });
});
