import { describe, expect, it } from 'vitest';
import { bodyOf, readMaqayis } from './maqayis';

const page = (text: string, printed = 94, vol = '1') => ({ text, page: printed, vol });
const read = (...pages: ReturnType<typeof page>[]) => readMaqayis(pages).map(([key, , from, to, text]) => ({ key, from, to, text }));
const title = (text: string) => `<span data-type='title' id=toc-1>${text}</span>`;

describe('Maqayis al-Lugha from the turath export', () => {
  it("drops the editor's footnotes and their marks, and nothing else", () => {
    expect(bodyOf('قال الخليل: آء. (^١)\nوقد قلنا.\n_________\n(^١) فى اللسان: «آء».')).toBe('قال الخليل: آء.\nوقد قلنا.');
  });

  it("gives back the headword's closing parenthesis where the host wrote the note mark over it", () => {
    expect(bodyOf('ومن ذلك قولهم (تَبَلْخَصَ (^٢» لحمُه')).toBe('ومن ذلك قولهم (تَبَلْخَصَ) لحمُه');
  });

  it('opens an entry at each heading, keys it by its root letters, and keeps the heading as the first line of the book text', () => {
    expect(read(page(`${title('باب الهمزة والراء وما يثلثهما')}\n${title('أرخ')}\nالهمزة والراء والخاء كلمةٌ واحدة.`))).toEqual([
      { key: '', from: 94, to: 94, text: 'باب الهمزة والراء وما يثلثهما' },
      { key: 'ءرخ', from: 94, to: 94, text: 'أرخ\nالهمزة والراء والخاء كلمةٌ واحدة.' },
    ]);
  });

  it("keys a doubled root, and a heading the editor put in brackets, by its letters", () => {
    expect(read(page(`${title('أبّ')}\nاعلم أن للهمزة والباء أصلين.\n${title('[بقر')}\nالباء والقاف والراء.`)).map(entry => entry.key)).toEqual(['ءب', 'بقر']);
  });

  it('runs a sentence on across a printed page with a space, but keeps a verse or a finished sentence on its own line', () => {
    expect(read(page(`${title('أثف')}\nوتأثَّف القوم اجتمعوا. قال`, 94), page('النابغة: كذا.', 95)).map(entry => [entry.text, entry.from, entry.to]))
      .toEqual([['أثف\nوتأثَّف القوم اجتمعوا. قال النابغة: كذا.', 94, 95]]);
    expect(read(page(`${title('أثف')}\nأصلٌ واحد.`, 94), page('قال الخليل: كذا.', 95))[0].text).toBe('أثف\nأصلٌ واحد.\nقال الخليل: كذا.');
    expect(read(page(`${title('أثر')}\nوتصدُرُ وهى راضيةٌ … عَنَ اُمرِى`, 94), page('تواربك أى تهمك.', 95))[0].text).toBe('أثر\nوتصدُرُ وهى راضيةٌ … عَنَ اُمرِى\nتواربك أى تهمك.');
  });
});
