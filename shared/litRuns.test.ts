import { describe, expect, it } from 'vitest';
import { litRuns } from './litRuns';

describe('litRuns marks the words a reader says inside a report without adding or dropping a letter', () => {
  it('joins back to the text and marks each phrase where it stands', () => {
    const text = 'قال: قُلْ هُوَ اللَّهُ أحَدٌ حِينَ تُمْسِي';
    const runs = litRuns(text, ['قُلْ هُوَ اللَّهُ أحَدٌ']);
    expect(runs.map(run => run.text).join('')).toBe(text);
    expect(runs.filter(run => run.lit).map(run => run.text)).toEqual(['قُلْ هُوَ اللَّهُ أحَدٌ']);
  });

  it('leaves the text whole when a phrase is not in it', () => {
    expect(litRuns('نص', ['غيره'])).toEqual([{ text: 'نص', lit: false }]);
  });

  it('marks overlapping phrases as one run, whichever comes first in the list', () => {
    const text = 'سبحان الله وبحمده سبحان الله العظيم';
    for (const phrases of [['سبحان الله وبحمده', 'وبحمده سبحان'], ['وبحمده سبحان', 'سبحان الله وبحمده']]) {
      const runs = litRuns(text, phrases);
      expect(runs.map(run => run.text).join('')).toBe(text);
      expect(runs.filter(run => run.lit).map(run => run.text)).toEqual(['سبحان الله وبحمده سبحان']);
    }
  });

  it('marks a phrase at its first place only, and skips an empty phrase', () => {
    const runs = litRuns('الله أكبر، الله أكبر', ['الله أكبر', '']);
    expect(runs).toEqual([{ text: 'الله أكبر', lit: true }, { text: '، الله أكبر', lit: false }]);
  });

  it('draws one band over two phrases that only a space keeps apart, as the evening «أمسينا» parts sit in its report', () => {
    const text = 'قال: أعوذ بك من شر ما في هذه الليلة وشر ما بعدها، ثم سكت';
    const runs = litRuns(text, ['أعوذ بك من شر ما في هذه', 'الليلة وشر ما بعدها']);
    expect(runs.map(run => run.text).join('')).toBe(text);
    expect(runs.filter(run => run.lit).map(run => run.text)).toEqual(['أعوذ بك من شر ما في هذه الليلة وشر ما بعدها']);
  });

  it('keeps words between two phrases unlit', () => {
    const runs = litRuns('سبحان الله قال الراوي الحمد لله', ['سبحان الله', 'الحمد لله']);
    expect(runs.filter(run => run.lit).map(run => run.text)).toEqual(['سبحان الله', 'الحمد لله']);
  });

  it('marks the phrase where it stands as a word, not inside an earlier longer one', () => {
    expect(litRuns('وعليه أبو بكر، وعلي', ['وعلي'])).toEqual([{ text: 'وعليه أبو بكر، ', lit: false }, { text: 'وعلي', lit: true }]);
    expect(litRuns('ويعرف بالمرقال', ['المرقال'])).toEqual([{ text: 'ويعرف ب', lit: false }, { text: 'المرقال', lit: true }]);
  });
});
