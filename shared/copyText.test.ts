import { describe, expect, it } from 'vitest';
import { copyText } from './copyText';
import { MUSHAF_BOOK } from './quiz/sources';

const mushaf = { kind: 'refs', lines: [`${MUSHAF_BOOK}، سورة الإخلاص`] } as const;
const place = { kind: 'place', text: 'الإخلاص ١' } as const;

describe('copyText', () => {
  it('keeps the pieces of one paragraph as the book joins them', () => {
    const text = copyText([
      { kind: 'words', text: 'عن عمر', line: 'a' },
      { kind: 'words', text: ' ', line: 'a' },
      { kind: 'words', text: 'قال: سمعت', line: 'a' },
      { kind: 'words', text: 'رواه مسلم.', line: 'b' },
    ]);
    expect(text).toBe('عن عمر قال: سمعت\nرواه مسلم.');
  });

  it('puts the place after its ayah, though the card shows it above', () => {
    expect(copyText([mushaf, place, { kind: 'ayah', text: 'قل هو الله أحد ١' }])).toBe('«قل هو الله أحد»\nالإخلاص ١');
  });

  it('names the mushaf when no place is shown, and each book once', () => {
    const book = { kind: 'refs', lines: ['صحيح مسلم، رقم ١'] } as const;
    expect(copyText([{ kind: 'ayah', text: 'قل هو الله أحد' }, mushaf, book, book]))
      .toBe(`«قل هو الله أحد»\n\n${mushaf.lines[0]}\n${book.lines[0]}`);
  });

  it('names whom the words are about above them, apart, so he does not read as their speaker', () => {
    expect(copyText([{ kind: 'words', text: 'أول من آمن من الرجال' }, { kind: 'title', text: 'أبو بكر الصديق' }]))
      .toBe('أبو بكر الصديق\n\nأول من آمن من الرجال');
  });

  it('is empty for a drawing, whose places and references alone are no text', () => {
    expect(copyText([{ kind: 'title', text: 'سورة الإخلاص' }, place, mushaf])).toBe('');
  });
});
