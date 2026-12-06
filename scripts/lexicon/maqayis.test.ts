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

  it('drops a note mark written over a closing parenthesis when no parenthesis is open on its line, adding nothing', () => {
    expect(bodyOf('للرّجُل الجافى المتَنَفِّج (^١) بما ليس عنده جِعْظَارٌ (^٢».')).toBe('للرّجُل الجافى المتَنَفِّج بما ليس عنده جِعْظَارٌ.');
  });

  it("drops the editor's note marks the host wrote inside an ayah's braces", () => {
    expect(bodyOf('قال تعالى: ﴿فَأَتْبَعَ سَبَبًا (¬٣﴾، [و]: ﴿ثُمَّ أَتْبَعَ سَبَبًا (¬٤﴾')).toBe('قال تعالى: ﴿فَأَتْبَعَ سَبَبًا﴾، [و]: ﴿ثُمَّ أَتْبَعَ سَبَبًا﴾');
    expect(bodyOf('كَيمَا تُعطَف إليك (¬*). وقَعَشت')).toBe('كَيمَا تُعطَف إليك. وقَعَشت');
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

  it("keeps a word the host wrapped in a heading mark inside its line, and makes a bare root line before «الخاء والراء…» a heading", () => {
    expect(read(page(`${title('خرث')}\nقال:\n${title('خَرج')}نا نُغالى\nخرج\nالخاء والراء والجيم أصلان.`)).map(entry => [entry.key, entry.text])).toEqual([
      ['خرث', 'خرث\nقال:\nخَرجنا نُغالى'],
      ['خرج', 'خرج\nالخاء والراء والجيم أصلان.'],
    ]);
  });

  it("drops a footnote number the host left after a heading, keeps the rest of the heading's line, and keys a heading that gives two forms by the first", () => {
    expect(read(page(`${title('كون')} ١\nالكاف والواو والنون.\n${title('عرو عرى')}\nالعين والراء.\n${title('عت')} *\nالعين والتاء.`)).map(entry => [entry.key, entry.text.split('\n')[0]]))
      .toEqual([['كون', 'كون'], ['عرو', 'عرو عرى'], ['عت', 'عت *']]);
  });

  it("stops each volume at the editor's «تم الجزء» line, and leaves out the editor's list of references at the end", () => {
    const entries = read(
      page(`${title('جرسم')}\nالجيم والراء.\nتم كتاب الجيم تم الجزء الأول من مقاييس اللغة بتقسيم محققه`, 513),
      page("<span class='title'>مراجع التحقيق والضبط </span>\nالأغانى", 514),
      page(`${title('حرف')}\nالحاء والراء.`, 3, '2'),
      page(`${title('تفسير الإشارات إلى بعض المراجع')}\nابن الأثير - الكامل`, 161, '6'),
    );
    expect(entries.map(entry => [entry.text, entry.from, entry.to])).toEqual([['جرسم\nالجيم والراء.\nتم كتاب الجيم', 513, 513], ['حرف\nالحاء والراء.', 3, 3]]);
  });

  it("ends the book at the author's closing words, leaving out the copyist's line and the editor's note after it", () => {
    const entries = read(page(`قد ذكرنا ما شَرَطْنا. والصَّلَاةُ على رسوله، الطيِّبين الطَّاهرين.\n\nقد وقعت الفراغة من كتابة كتاب المقاييس اللغة (^٢).\n\n[بدأت تحقيق هذا الكتاب سنة ١٣٦٥]\nعبد السلام محمد هارون\n_________\n(^٢) كذا وردت عبارة ناسخ الأصل.`, 160));
    expect(entries.map(entry => entry.text)).toEqual(['قد ذكرنا ما شَرَطْنا. والصَّلَاةُ على رسوله، الطيِّبين الطَّاهرين.']);
  });

  it("gives no root key to a «كتاب» or «باب» heading, and keeps the Shamela page id of the entry's first page", () => {
    const pages = [page('مقدمة المحقق', 1, 'muqaddima'), page(`${title('كتاب الهاء')}\n${title('باب الهاء')}\n${title('هب')}\nالهاء والباء.`, 3)];
    expect(readMaqayis(pages).map(([key, , , , , id]) => [key, id])).toEqual([['', 2], ['', 2], ['هب', 2]]);
  });
});

