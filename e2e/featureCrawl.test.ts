import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PICKS, RULE_PAGE, RULE_PERSON, bare, broken, itemNames } from './featureCrawl.mjs';

const names = itemNames(path.join(__dirname, '..'));
const umar = { key: 'عمر بن الخطاب', things: [{ kind: 'person', slug: 'umar-ibn-al-khattab' }] };
const badr = { key: 'غزوة بدر', things: [{ kind: 'battle', slug: 'badr' }] };

describe('the walk that taps names', () => {
  it('knows a vowelled name and a plain one as the same person', () => {
    expect(bare('عُمَرُ بْنُ الْخَطَّابِ')).toBe(bare('عمر بن الخطاب'));
    expect(names.get(bare('عمر بن الخطاب'))).toContainEqual({ kind: 'person', slug: 'umar-ibn-al-khattab' });
  });

  it('passes a name that opens its own page, and says where every other name went', () => {
    const findings = [
      { ...umar, went: { path: '/person', slug: 'umar-ibn-al-khattab' } },
      { ...umar, went: { path: '/ties', slug: 'umar-ibn-al-khattab' } },
      { ...umar, went: null },
      { ...badr, went: { sheet: true } },
      { ...badr, went: { sheet: false } },
    ];
    expect(broken('الغزوة', findings)).toEqual({
      [RULE_PERSON]: ['الغزوة: «عمر بن الخطاب» opens الصلات', 'الغزوة: «عمر بن الخطاب» is plain text'],
      [RULE_PAGE]: ['الغزوة: «غزوة بدر» opens a sheet of its own', 'الغزوة: «غزوة بدر» opens nothing'],
    });
  });

  it('lets a chapter card on the stories page open the chapter it names, and nothing else', () => {
    const card = { ...badr, text: 'غزوة بدر' };
    const chapter = { path: '/story-chapter', slug: null, name: 'غزوة بدر' };
    expect(broken('قصص السيرة', [{ ...card, went: chapter }])[RULE_PAGE]).toEqual([]);
    expect(broken('الغزوة', [{ ...card, went: chapter }])[RULE_PAGE]).toHaveLength(1);
    for (const went of [{ ...chapter, name: 'غزوة أحد' }, { ...chapter, name: null }, { ...chapter, path: '/stories' }, { sheet: true }, { sheet: false }, null]) {
      expect(broken('قصص السيرة', [{ ...card, went }])[RULE_PAGE]).toHaveLength(1);
    }
  });

  it('lets a drawing that picks a person on a tap stay on its screen', () => {
    const [screen] = [...PICKS.keys()];
    expect(broken(screen, [{ ...umar, went: { sheet: false } }])[RULE_PERSON]).toEqual([]);
  });
});
