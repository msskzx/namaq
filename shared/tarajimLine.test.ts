import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nasabSources } from './drawingCards';
import type { AppPerson } from './tarajim';
import { bareName, chainOf, foldTop, FOLD_RUN, lineOf, meetingOf, nasabNote, nasabTree, straightRun, type NasabNode } from './tarajimLine';
import { allPeople } from './peopleDirectory';
const peopleJson = allPeople();

const people = peopleJson as AppPerson[];
const person = (slug: string) => people.find((p) => p.slug === slug)!;
const names = (slug: string) => lineOf(person(slug), people).map((n) => bareName(n.name));
const meet = (a: string, b: string) => {
  const la = lineOf(person(a), people);
  const lb = lineOf(person(b), people);
  const at = meetingOf(la, lb);
  return at && la[at.a].name.replace(/[ً-ْٰـ]/g, '');
};

describe('lineOf', () => {
  it('keeps disputed fathers out of both inferred and printed lineage paths', () => {
    const parents = ['أحمد', 'سعد'].map(name => ({ name, slug: name, sex: 'MALE', disputed: true }));
    for (const nasab of [['زيد'], ['زيد', 'أحمد', 'عمرو']]) {
      const child = { name: 'زيد', slug: 'child', nasab, parents };
      const father = { name: 'أحمد', slug: 'أحمد', nasab: ['أحمد', 'عمرو'], parents: [] };
      expect(lineOf(child, [child, father]).map(n => n.name)).toEqual(['زيد']);
    }
  });

  it('keeps the line it worked out whole when a caller changes the list it was handed (lines are kept for speed)', () => {
    const first = lineOf(person('az-zubayr-ibn-al-awwam'), people);
    const whole = first.length;
    first.splice(1);
    expect(lineOf(person('az-zubayr-ibn-al-awwam'), people)).toHaveLength(whole);
  });

  it('carries al-Zubayr on past «غالب» through the Prophet’s nasab', () => {
    const line = names('az-zubayr-ibn-al-awwam');
    expect(line.slice(0, 3)).toEqual(['الزبير', 'العوام', 'خويلد']);
    expect(line.at(-1)).toBe('عدنان');
    expect(line.filter((n) => n === 'غالب')).toHaveLength(1);
  });

  it('gives al-Abbas, whose heading names no father, his father from the entry and the fathers above him', () => {
    expect(names('al-abbas-ibn-abd-al-muttalib').slice(0, 4)).toEqual(['العباس', 'عبد المطلب', 'هاشم', 'عبد مناف']);
  });
});

describe('meetingOf', () => {
  it('finds where two lines meet', () => {
    expect(meet('al-abbas-ibn-abd-al-muttalib', 'prophet-muhammad')).toBe('عبد المطلب');
    expect(meet('jaafar-ibn-abi-talib', 'prophet-muhammad')).toBe('عبد المطلب');
    expect(meet('az-zubayr-ibn-al-awwam', 'prophet-muhammad')).toBe('قصي');
    expect(meet('talhah-ibn-ubaydullah', 'aisha-bint-abi-bakr')).toBe('عمرو');
    expect(meet('talhah-ibn-ubaydullah', 'az-zubayr-ibn-al-awwam')).toBe('مرة');
    expect(meet('hamzah-ibn-abd-al-muttalib', 'safiyyah-bint-abd-al-muttalib')).toBe('عبد المطلب');
  });

  it('meets at a father one line names by kunya and name and the other by his name alone', () => {
    expect(meet('said-ibn-al-as-ibn-said', 'khalid-ibn-said')).toBe('أبي أحيحة سعيد');
  });
});

describe('nasabTree', () => {
  it('joins two lines down to where they part, and folds the shared line above', () => {
    const picked = ['al-abbas-ibn-abd-al-muttalib', 'prophet-muhammad'].map((slug) => ({ slug, line: lineOf(person(slug), people) }));
    const roots = nasabTree(picked);
    expect(roots).toHaveLength(1);
    const { above, start } = foldTop(roots[0]);
    expect(bareName(start.name)).toBe('عبد المطلب');
    expect(bareName(above[0])).toBe('هاشم');
    expect(start.children.map((c) => bareName(c.name)).sort()).toEqual(['العباس', 'عبد الله']);
    expect(start.children.find((c) => bareName(c.name) === 'عبد الله')!.children[0].people).toEqual(['prophet-muhammad']);
  });
});

describe('safeguards', () => {
  const man = (slug: string, nasab: string[], father?: string): AppPerson => ({
    ...person('talhah-ibn-ubaydullah'), slug, name: nasab[0], nasab,
    parents: father ? [{ slug: father, name: nasab[1], inApp: false, sex: 'MALE', text: '', refs: [], by: [] }] : [],
  } as AppPerson);

  it('never carries a line of two names on by a common name alone', () => {
    const jabir = man('jabir', ['جابر', 'عبد الله'], 'abdullah-ibn-amr');
    const all = [...people, jabir];
    expect(lineOf(jabir, all).map((n) => n.bare)).toEqual(['جابر', 'عبد الله']);
  });

  it('carries a son through his father’s own entry even when the son’s heading shortens the nasab', () => {
    const amr = man('amr-ibn-al-jumuh', ['عمرو', 'الجموح', 'زيد', 'حرام', 'كعب'], 'al-jumuh');
    const muadh = man('muadh', ['معاذ', 'عمرو', 'الجموح', 'كعب'], 'amr-ibn-al-jumuh');
    const all = [amr, muadh];
    expect(lineOf(muadh, all).map((n) => n.bare)).toEqual(['معاذ', 'عمرو', 'الجموح', 'زيد', 'حرام', 'كعب']);
    const roots = nasabTree([muadh, amr].map((p) => ({ slug: p.slug, line: lineOf(p, all) })));
    expect(roots).toHaveLength(1);
  });

  it('carries a short line through a brother the entries name as the same father', () => {
    expect(names('safiyyah-bint-abd-al-muttalib').slice(0, 3)).toEqual(['صفيه', 'عبد المطلب', 'هاشم']);
  });

  it('draws two lines whose top fathers only share a name as two trees', () => {
    const a = man('a', ['زيد', 'خالد', 'عمرو'], 'x');
    const b = man('b', ['بكر', 'سعد', 'عمرو'], 'y');
    const all = [a, b];
    const roots = nasabTree([a, b].map((p) => ({ slug: p.slug, line: lineOf(p, all) })));
    expect(roots).toHaveLength(2);
  });

  it('keeps every tree when a line reaches above a top another line has already drawn higher', () => {
    const line = (slug: string, ns: string[]) => ({ slug, line: ns.map((n) => ({ name: n, bare: n, from: slug })) });
    const roots = nasabTree([
      line('a', ['a', 'x', 'y', 'z']),
      line('b', ['b', 'y', 'z', 'w', 'v']),
      line('d', ['d', 'm', 'n']),
      line('c', ['c', 'x', 'y', 'z', 'w', 'v', 'u']),
    ]);
    expect(roots.map((r) => r.key).sort()).toEqual(['n', 'u']);
    const count = (n: NasabNode): number => 1 + n.children.reduce((sum, c) => sum + count(c), 0);
    expect(count(roots.find((r) => r.key === 'u')!)).toBe(9);
  });
});

describe('kunyaName', () => {
  it('reads a kunya in the nominative whatever case the book gives it in', async () => {
    const { kunyaName } = await import('./tarajim');
    expect(kunyaName('أَبَا تُرَابٍ')).toBe('أبو تراب');
    expect(kunyaName('أَبِي عَبْدِ اللهِ')).toBe('أبو عبد الله');
    expect(kunyaName('أَبُو مُحَمَّدٍ')).toBe('أبو محمد');
    expect(kunyaName('ذَا الجَنَاحَيْنِ')).toBe('ذو الجناحين');
  });
});

describe('nasab slips', () => {
  it('names only people that exist and a name their nasab prints, each with a note', async () => {
    const { slips } = (await import('./data/tarajim/nasabSlips.json')).default as { slips: Record<string, { at: string; note: string }> };
    for (const [slug, slip] of Object.entries(slips)) {
      const p = people.find((x) => x.slug === slug);
      expect(p).toBeDefined();
      expect(p!.nasab.map(bareName)).toContain(bareName(slip.at));
      expect(slip.note.length).toBeGreaterThan(0);
    }
  });
});

describe('a father another book adds to the nasab', () => {
  it('is in the words of the page he is cited to', async () => {
    const { added } = (await import('./data/tarajim/nasabSlips.json')).default;
    for (const { ref, quote, after, name, before } of added) {
      expect(readFileSync(`data/history/sources/${ref.work}-khanji/v${ref.volume}/${ref.page}.md`, 'utf8')).toContain(quote);
      expect(bareName(quote)).toContain(bareName(`${after} بن ${name} بن ${before}`));
    }
  });

  it('gives Umar and his kin one chain through عبد الله بن قرط, with no رياح left beside قرط (owner, 2026-12-24)', () => {
    const kin = ['umar-ibn-al-khattab', 'zaid-ibn-al-khattab', 'abdullah-ibn-umar', 'hafsa-bint-umar', 'saeed-ibn-zaid'];
    const above = kin.map(slug => names(slug).slice(names(slug).indexOf('رياح')));
    for (const chain of above) expect(chain).toEqual(above[0]);
    expect(above[0].slice(0, 4)).toEqual(['رياح', 'عبد الله', 'قرط', 'رزاح']);
    for (const { slug } of people) expect(` ${names(slug).join(' بن ')} `, slug).not.toContain(' رياح بن قرط ');
    expect(meet('umar-ibn-al-khattab', 'saeed-ibn-zaid')).toBe('نفيل');
  });

  it('is credited to his book, and to no one whose line lacks him', () => {
    const books = (slug: string) => nasabSources(person(slug), people).map(source => source.book);
    expect(books('umar-ibn-al-khattab')).toContain('الطبقات الكبرى');
    expect(nasabNote(lineOf(person('umar-ibn-al-khattab'), people))).toContain('ابن سعد');
    expect(books('abu-bakr-as-siddiq')).not.toContain('الطبقات الكبرى');
    expect(nasabNote(lineOf(person('abu-bakr-as-siddiq'), people))).not.toContain('ابن سعد');
  });
});

describe('names in a line', () => {
  const man = (slug: string, nasab: string[], parents: { name: string; sex: 'MALE' | 'FEMALE' }[] = []): AppPerson => ({
    ...person('talhah-ibn-ubaydullah'), slug, name: nasab[0], nasab,
    parents: parents.map((p) => ({ slug: `${slug}-${p.sex}`, name: p.name, inApp: false, sex: p.sex, text: '', refs: [], by: [] })),
  } as AppPerson);

  it('reads a man named by his mother through the father his entry names', () => {
    const safwan = man('safwan', ['صفوان', 'بيضاء'], [{ name: 'دعد بنت جحدم', sex: 'FEMALE' }, { name: 'وهب بن ربيعة بن هلال', sex: 'MALE' }]);
    expect(lineOf(safwan, [safwan]).map((n) => n.bare)).toEqual(['صفوان', 'وهب', 'ربيعه', 'هلال']);
  });

  it('meets two lines at a father one of them gives with his laqab («مالك الأغر» is «مالك»)', () => {
    const thabit = man('thabit', ['ثابت', 'قيس', 'زهير', 'مالك', 'امرئ القيس', 'مالك الأغر', 'ثعلبة']);
    const saad = man('saad', ['سعد', 'الربيع', 'أبي زهير', 'مالك', 'امرئ القيس', 'مالك', 'ثعلبة']);
    const all = [thabit, saad];
    const at = meetingOf(lineOf(thabit, all), lineOf(saad, all))!;
    expect(bareName(lineOf(thabit, all)[at.a].name)).toBe('مالك');
    expect(at.a).toBe(3);
  });
});

describe('the tree as drawn (owner, 2026-11-20)', () => {
  const tree = (...slugs: string[]) => nasabTree(slugs.map((slug) => ({ slug, line: lineOf(person(slug), people) })));
  const all = (node: NasabNode): NasabNode[] => [node, ...node.children.flatMap(all)];
  const picked = (node: NasabNode) => node.people.length > 0;

  it('names each father in his box in the nominative, while the chain after «بن» keeps the genitive', () => {
    const boxes = all(tree('prophet-muhammad', 'abu-bakr-as-siddiq', 'ali-ibn-abi-talib')[0]).map((n) => n.name);
    expect(boxes.some((name) => name.startsWith('أبو قحافة'))).toBe(true);
    expect(boxes.some((name) => name.startsWith('أبو طالب'))).toBe(true);
    expect(boxes.filter((name) => /(^|\s)أبي\s/u.test(name))).toEqual([]);
    const ali = person('ali-ibn-abi-talib');
    const line = lineOf(ali, people);
    expect(chainOf(ali, line, 1)).toMatch(/^علي بن أبي طالب/u);
  });

  it('gives a father his own page, up through each grandfather with one, and leaves the others plain', () => {
    const pages = (slug: string) => all(tree(slug)[0]).filter((node) => node.page).map((node) => node.page);
    expect(pages('aisha-bint-abi-bakr')).toEqual(['abu-bakr-as-siddiq']);
    expect(pages('abdullah-ibn-al-harith-ibn-nawfal')).toEqual(['nawfal-ibn-al-harith', 'al-harith-ibn-nawfal']);
    expect(pages('umar-ibn-al-khattab')).toEqual([]);
  });

  it('folds only fathers between the meeting and each person\'s father, one person\'s tree too', () => {
    for (const slugs of [['prophet-muhammad'], ['prophet-muhammad', 'abu-bakr-as-siddiq', 'ali-ibn-abi-talib']]) {
      const roots = tree(...slugs);
      const start = slugs.length > 1 ? foldTop(roots[0]).start : roots[0];
      const runs = all(start).filter((node) => node !== start).map((node) => straightRun(node, picked)).filter((run) => run.length >= FOLD_RUN);
      expect(runs.length).toBeGreaterThan(0);
      for (const run of runs) for (const node of run) {
        expect(node.people).toEqual([]);
        expect(node.children).toHaveLength(1);
        expect(node.children[0].people).toEqual([]);
      }
      const folded = new Set(runs.flat());
      for (const node of all(start).filter(picked)) {
        expect(folded.has(node)).toBe(false);
        const father = all(start).find((n) => n.children.includes(node));
        if (father) expect(folded.has(father)).toBe(false);
      }
    }
  });
});
