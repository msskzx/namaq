import { describe, expect, it } from 'vitest';
import { bookText, passage, savedBookText } from './bookText';

describe('a book passage kept on the phone', () => {
  it('comes back with its words after a quiz run is saved as JSON and read again', () => {
    const run = { questions: [{ witness: { words: passage('bukhari', 8, 'عَنِ ابْنِ عُمَرَ  رضي الله عنهما', true) } }] };
    const back = JSON.parse(JSON.stringify(run), savedBookText) as typeof run;
    expect(bookText(back.questions[0].witness.words.text)).toBe('عَنِ ابْنِ عُمَرَ  رضي الله عنهما');
    expect(back.questions[0].witness.words).toMatchObject({ book: 'bukhari', at: 8, cut: true });
  });

  it('leaves no book words in plain view once saved', () => {
    expect(JSON.stringify(passage('adhkar', 1, 'سبحان الله').text)).not.toMatch(/"text"|^"/);
  });
});
