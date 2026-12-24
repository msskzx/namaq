import { allPeople } from './peopleDirectory';
import { describe, expect, it } from 'vitest';
import { namePieces, onePerHadith, saidBy, virtueGroups, virtueReports, type PersonFact } from './tarajim';

const fact = (by: string[], more: Partial<PersonFact> = {}) => ({ id: 'x', text: 'x', refs: [], by, ...more }) as PersonFact;

describe('sayer lines', () => {
  it('names who says it before the quote, a kunya after «قال» in the nominative', () => {
    expect(saidBy(fact(['أبي هريرة']))).toBe('قال أبو هريرة:');
    expect(saidBy(fact(['رسول الله ﷺ']))).toBe('قال النبي ﷺ:');
  });

  it('says «قالت» for a woman, «قيل» for an unnamed view, and nothing for the author\'s own words: no «قال الذهبي» of ours (owner, 2026-12-04)', () => {
    expect(saidBy(fact(['عائشة']))).toBe('قالت عائشة:');
    expect(saidBy(fact(['أم سلمة']))).toBe('قالت أم سلمة:');
    expect(saidBy(fact(['أم خالد بنت خالد بن سعيد']))).toBe('قالت أم خالد بنت خالد بن سعيد:');
    expect(saidBy(fact(['أنس']))).toBe('قال أنس:');
    expect(saidBy(fact([], { anonymous: true }))).toBe('قيل:');
    expect(saidBy(fact([]))).toBeUndefined();
  });
});

describe('virtues by who says them', () => {
  it('puts the book\'s own words first, then the Prophet\'s ﷺ, then each sayer once, under one name', () => {
    const facts = [
      fact([], { text: 'أول من آمن من الرجال' }),
      fact(['عمر بن الخطاب'], { text: 'سيدنا' }),
      fact(['رسول الله ﷺ'], { text: 'خليلا' }),
      fact(['علي بن أبي طالب'], { text: 'خير هذه الأمة' }),
      fact(['رسول الله ﷺ'], { text: 'صاحبي' }),
      fact(['علي'], { text: 'المصاحف' }),
    ];
    const groups = virtueGroups(facts);
    expect(groups.map(g => g.by)).toEqual([undefined, 'قال النبي ﷺ:', 'قال عمر بن الخطاب:', 'قال علي بن أبي طالب:']);
    expect(groups[1].items.map(item => item.fact.text)).toEqual(['خليلا', 'صاحبي']);
    expect(groups[3].items.map(item => item.at)).toEqual([3, 5]);
  });
});

describe('virtues from one Sahih hadith', () => {
  it('shows the hadith once when two of his virtues are in it (Abu Bakr\'s «خليلا» and «خوخة», both Muslim 2382), with both pages', () => {
    const muslim = (n: number) => ({ book: 'muslim', n }) as NonNullable<PersonFact['sahih']>[number];
    const items = [
      { fact: fact(['رسول الله ﷺ'], { text: 'خليلا', sahih: [muslim(2382)], refs: [{ volume: 3, page: '10' }] }), at: 0 },
      { fact: fact(['رسول الله ﷺ'], { text: 'خوخة', sahih: [muslim(2382)], refs: [{ volume: 3, page: '11' }] }), at: 1 },
      { fact: fact(['رسول الله ﷺ'], { text: 'ويأبى الله', sahih: [muslim(2387)], refs: [] }), at: 2 },
      { fact: fact([], { text: 'أول من آمن' }), at: 3 },
    ];
    const shown = onePerHadith(items);
    expect(shown.map(item => item.at)).toEqual([0, 2, 3]);
    expect(shown[0].also).toEqual([1]);
    expect(shown[0].fact.refs).toEqual([{ volume: 3, page: '10' }, { volume: 3, page: '11' }]);
  });

  it('keeps two routes under one Sahih number apart: each is its own wording', () => {
    const route = (r: string) => ({ book: 'muslim', n: 2382, route: r }) as NonNullable<PersonFact['sahih']>[number];
    const items = [
      { fact: fact(['رسول الله ﷺ'], { text: 'خليلا', sahih: [route('٢')] }), at: 0 },
      { fact: fact(['رسول الله ﷺ'], { text: 'خوخة', sahih: [route('٣')] }), at: 1 },
    ];
    expect(onePerHadith(items).map(item => item.at)).toEqual([0, 1]);
  });
});

describe('virtues as separate reports', () => {
  it('joins the two Sahihs\' wordings of what al-Dhahabi tells once, and keeps every virtue in some report', () => {
    const sahih = (book: 'bukhari' | 'muslim', n: number) => [{ book, n }] as NonNullable<PersonFact['sahih']>;
    const isnad = 'مالك، عن أبي النضر، أن رسول الله ﷺ جلس على المنبر فقال:';
    const refs = [{ volume: 3, page: '10' }];
    const told = { isnad, refs };
    const facts = [
      fact([], { text: 'أول من آمن' }),
      fact(['رسول الله ﷺ'], { text: 'أمن الناس', sahih: sahih('bukhari', 3654), ...told }),
      fact(['رسول الله ﷺ'], { text: 'خليلا', sahih: sahih('muslim', 2382), refs, isnad: `${isnad} إن أمن الناس` }),
      fact(['رسول الله ﷺ'], { text: 'خوخة', sahih: sahih('muslim', 2382), ...told }),
      fact(['رسول الله ﷺ'], { text: 'صاحبي', sahih: sahih('bukhari', 4640), isnad, refs: [{ volume: 3, page: '13' }] }),
      fact(['رسول الله ﷺ'], { text: 'فأتي أبا بكر', sahih: sahih('bukhari', 7360) }),
    ];
    expect(virtueReports(facts).map(({ versions }) => versions.map(({ text }) => text)))
      .toEqual([['أمن الناس', 'خليلا'], ['صاحبي'], ['فأتي أبا بكر'], ['أول من آمن']]);
  });

  it('finds such a pair in the book itself, and only of one hadith each', () => {
    const joined = allPeople().flatMap(person => virtueReports(person.virtues).filter(({ versions }) => versions.length > 1).map(({ versions }) => versions.map(({ sahih }) => `${sahih![0].book} ${sahih![0].n}`)));
    expect(joined).toEqual([['bukhari 3654', 'muslim 2382']]);
  });
});

describe('his names in a text', () => {
  const marked = (text: string, names: string[]) => namePieces(text, names).filter(piece => piece.name).map(piece => piece.text);
  it('finds a kunya in any case, with or without short vowels, and not inside another word', () => {
    expect(marked('لا تبقين في المسجد خوخة إلا خوخة أبي بكر', ['أبو بكر'])).toEqual(['أبي بكر']);
    expect(marked('ويأبي الله والمؤمنون إلا أبا بكر', ['أبو بكر'])).toEqual(['أبا بكر']);
    expect(marked('وَكَانَ أَبُو بَكْرَةَ مِنْ فُقَهَاءِ الصَّحَابَةِ', ['أبو بكرة'])).toEqual(['أَبُو بَكْرَةَ']);
    expect(marked('خير هذه الأمة بعد نبيها أبو بكر، وعمر', ['أبو بكر', 'عمر'])).toEqual(['أبو بكر', 'عمر']);
    expect(marked('عمرو بن العاص', ['عمر'])).toEqual([]);
  });
  it('gives the whole text back in order', () => {
    const text = 'إن لم تجديني فأتي أبا بكر';
    expect(namePieces(text, ['أبو بكر']).map(piece => piece.text).join('')).toBe(text);
  });
});
