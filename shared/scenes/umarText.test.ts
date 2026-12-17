import { describe, expect, it } from 'vitest';
import { bareHadith } from '../hadith';
import { bookText } from '../bookText';
import { UMAR_TEXTS, type UmarTextKey } from './umar';
import { umarTextWords } from './umarText';

const KEYS = Object.keys(UMAR_TEXTS) as UmarTextKey[];

describe('Umar in the scene texts', () => {
  it('marks every «عمر» in every text red and nothing else, so red means Umar alone (owner)', () => {
    let marked = 0;
    for (const key of KEYS) {
      for (const word of umarTextWords(key)) {
        const bare = bareHadith(bookText(word.words.text)).replace(/^[وف]/, '').replace(/[،:.؟"»]+$/, '');
        expect(word.name, `${key}: ${bare}`).toBe(bare === 'عمر');
        if (word.name) marked++;
      }
    }
    expect(marked).toBeGreaterThan(0);
  });

  it('turns red, in the Rashidun hadith, exactly «الخلفاء الراشدين المهديين» (owner)', () => {
    for (const key of KEYS) {
      const red = umarTextWords(key).filter(word => word.red).map(word => bareHadith(bookText(word.words.text)).replace(/[،:.؟"»]+$/, ''));
      expect(red, key).toEqual(key === 'rashidun' ? ['الخلفاء', 'الراشدين', 'المهديين'] : []);
    }
  });
});
