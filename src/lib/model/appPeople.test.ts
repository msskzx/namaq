import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allPeople } from '@shared/peopleDirectory';
import { loadModel } from './load';
import { loadStorePage } from '../history/sourceStore';
import { locateSpanRecord } from './render';
import { matchForm } from './span';
import { nasabOf, nominativeName, NAME_VOWELS, VIRTUE_NOT_PRAISE_FILE, VIRTUE_SAHIH_FILE } from './appPeople';
import { ayahAccounts, PROPHET_NAME } from '@shared/tarajim';
import { bareName } from '@shared/tarajimLine';

const withoutEndings = (text: string) => text.replace(/[\u064B-\u0650\u0652]+(?=\u0651?(?: |$))|(?<=\u0651)[\u064B-\u0650](?= |$)/gu, '');

describe('the phone app people', () => {
  it('keeps a precise value page when one statement spans an appearance and a death age', () => {
    const saad = allPeople().find(p => p.entry.unit === 'siyar-v4-56-saad-ibn-muadh')!;
    expect(saad.appearance.find(f => f.id?.endsWith('#a_sm_look_wq'))?.refs.map(r => r.page)).toEqual(['289']);
    expect(saad.died.age.find(f => f.id?.endsWith('#a_sm_age37'))?.refs.map(r => r.page)).toEqual(['290']);
  });

  it("reads a nasab that stops at the father on in a child's printed line, as al-Dhahabi gives it once for the family", async () => {
    const people = allPeople();
    const suhayl = people.find((person) => person.slug === 'suhail-ibn-amr')!;
    const son = people.find((person) => person.slug === 'abu-jandal')!;
    expect(son.fullName!.text.endsWith(suhayl.fullName!.text)).toBe(true);
    expect(suhayl.fullName!.refs).toEqual(son.fullName!.refs);
    expect(suhayl.nasab).toEqual(son.nasab.slice(1));
    const borrowed = people.filter((person) => person.fullName?.id && !person.fullName.id.startsWith(`${person.entry.unit}#`));
    expect(borrowed.map((person) => person.slug)).toEqual(['suhail-ibn-amr']);
    expect(people.find((person) => person.slug === 'al-abbas-ibn-abd-al-muttalib')!.fullName!.text).toContain('عَمُّ رَسُوْلِ اللهِ');
  }, 30_000);

  it("vowels every name as al-Dhahabi does: the opening words of one of his own lines, or words he prints elsewhere, in the nominative, with no vowel of ours but a case ending", async () => {
    const people = allPeople();
    const vowelled = people.filter((person) => person.vowelled);
    expect(people.filter((person) => !person.vowelled).map((person) => person.slug)).toEqual(['prophet-muhammad']);
    for (const person of vowelled) {
      const lines = [person.fullName, ...(person.otherNames ?? []), ...person.kunya, ...person.laqab, ...person.nameVariants].map((fact) => fact?.text ?? '');
      const borrowed = !person.fullName?.id?.startsWith(`${person.entry.unit}#`);
      const elsewhere = NAME_VOWELS[person.slug];
      if (!elsewhere) expect(borrowed || lines.some((line) => line.startsWith(person.vowelled!)), person.slug).toBe(true);
      else for (const { text, printed: inPrint = text, volume, page } of elsewhere) {
        const printed = loadStorePage('.', 'siyar-alam-al-nubala-risalah', volume, page)!.body.split(/[^\u0621-\u065F\u0670]+/u).join(' ').replace(/ وَ(?=أ)/gu, ' ');
        expect(` ${printed} `, `${person.slug} ${volume}/${page}`).toContain(` ${inPrint} `);
        expect(withoutEndings(text), person.slug).toBe(withoutEndings(inPrint));
      }
      expect(bareName(person.vowelled!), person.slug).toBe(bareName(person.name));
      expect(person.vowelled!.split(' ')[0], person.slug).not.toMatch(/[ًٍَِ]$/u);
    }
    expect(people.find((person) => person.slug === 'suhail-ibn-amr')!.vowelled).toBe('سُهَيْلُ بنُ عَمْرٍو');
  }, 30_000);

  it('brings a report in with the book\'s own words only: one run of the printed page up to the report, in one sentence', async () => {
    const folders = loadModel('.');
    const people = allPeople();
    const leads = people.flatMap((person) => person.appearance.filter((fact) => fact.lead));
    expect(leads.length).toBeGreaterThan(0);
    expect(leads.every((fact) => fact.id)).toBe(true);
    for (const fact of leads) {
      const unit = (fact.id ?? '').split('#')[0];
      const folder = folders.find((one) => one.units.some((file) => file.unit.id === unit))!;
      const pages = folder.units.find((file) => file.unit.id === unit)!.spans
        .map((span) => matchForm(locateSpanRecord(folder, span, '.').body).replace(/,/g, '،').replace(/\s+/gu, ' '));
      expect(fact.lead!, fact.id).not.toMatch(/[.؟!]/u);
      const run = `${fact.lead} ${fact.text.split(/\s+/u).slice(0, 3).join(' ')}`;
      expect(pages.some((page) => page.includes(run)), `${fact.id}: ${run}`).toBe(true);
    }
  }, 60_000);

  it('shows the whole report above a virtue, from its printed isnad, with no word of the pages left out (owner, 2026-12-12)', async () => {
    const folders = loadModel('.');
    const people = allPeople();
    const chained = people.flatMap((person) => person.virtues.filter((fact) => fact.isnad));
    expect(chained.length).toBeGreaterThan(0);
    const flat = (text: string) => text.replace(/,/g, '،').replace(/[(«"]\s*/gu, '').replace(/\s+/gu, ' ').trim();
    for (const fact of chained) {
      const unit = (fact.id ?? '').split('#')[0];
      const folder = folders.find((one) => one.units.some((file) => file.unit.id === unit))!;
      const spans = folder.units.find((file) => file.unit.id === unit)!.spans.filter((span) => span.layer === 'MAIN');
      const witness = folder.witnesses.find((one) => one.edition === spans[0].edition)!.slug;
      const numbers = spans.map((span) => Number(span.page));
      const pages = Array.from({ length: Math.max(...numbers) - Math.min(...numbers) + 1 }, (_, i) => loadStorePage('.', witness, spans[0].volume, String(Math.min(...numbers) + i))?.body ?? '')
        .map((body) => flat(matchForm(body)));
      const joined = pages.map((_, i) => pages.slice(i, i + 3).join(' '));
      const run = `${flat(fact.isnad!)} ${flat(fact.text).split(/\s+/u).slice(0, 2).join(' ')}`;
      expect(joined.some((text) => text.includes(run)), `${fact.id}: ${run.slice(0, 80)}`).toBe(true);
    }
  }, 60_000);

  it("shows a saying of the Prophet ﷺ on a person's page only in al-Bukhari's or Muslim's words (owner, 2026-12-12)", async () => {
    const people = allPeople();
    const sayings = people.flatMap((person) => person.virtues.filter((fact) => fact.by.includes(PROPHET_NAME)));
    expect(sayings.length).toBeGreaterThan(0);
    for (const fact of sayings) expect(fact.sahih?.length, fact.id).toBeGreaterThan(0);
    const read = JSON.parse(readFileSync(VIRTUE_SAHIH_FILE, 'utf8')) as { sayings: Record<string, unknown>; siyar: Record<string, string>; byNote: Record<string, string> };
    const withSahih = people.flatMap((person) => [...person.virtues, ...ayahAccounts(person.ayat)]);
    for (const [id, hadith] of Object.entries(read.byNote)) {
      const shown = withSahih.filter((fact) => fact.id === id);
      expect(shown.length, id).toBeGreaterThan(0);
      for (const fact of shown) expect(fact.sahih && `${fact.sahih[0].book} ${fact.sahih[0].n}`, id).toBe(hadith);
    }
    const virtues = people.flatMap((person) => person.virtues);
    for (const id of Object.keys(read.sayings)) expect(virtues.find((fact) => fact.id === id)?.sahih?.length, id).toBe(1);
    for (const id of Object.keys(read.siyar)) {
      expect(virtues.some((fact) => fact.id === id), id).toBe(true);
      expect(virtues.find((fact) => fact.id === id)?.sahih, id).toBeUndefined();
    }
  }, 60_000);

  it('leaves out of «مناقبه» each line the owner read as no praise, and each one names a virtue in the model', async () => {
    const plain = Object.keys((JSON.parse(readFileSync(VIRTUE_NOT_PRAISE_FILE, 'utf8')) as { plain: Record<string, string> }).plain);
    const virtues = new Set(loadModel('.').flatMap((folder) => folder.units.flatMap((unit) => unit.assertions
      .filter((assertion) => assertion.predicate === 'VIRTUE').map((assertion) => `${unit.unit.id}#${assertion.id}`))));
    const shown = allPeople().flatMap((person) => person.virtues.map((fact) => fact.id));
    expect(plain.length).toBeGreaterThan(0);
    for (const id of plain) {
      expect(virtues.has(id), id).toBe(true);
      expect(shown, id).not.toContain(id);
    }
  }, 60_000);

  it('marks a title «على خلاف» only while every passage that gives it is disputed', async () => {
    const people = allPeople();
    const naqib = (slug: string) => people.find((person) => person.slug === slug)!.titles.find((title) => title.title === 'naqib')!;
    expect(naqib('abu-al-haytham-ibn-at-tayyihan').disputed).toBe(true);
    expect(naqib('ubadah-ibn-al-samit').sentences!.length).toBeGreaterThan(1);
    expect(naqib('ubadah-ibn-al-samit').disputed).toBeUndefined();
    expect(naqib('usayd-ibn-al-hudayr').disputed).toBeUndefined();
    expect(naqib('abu-al-haytham-ibn-at-tayyihan').refs.map((ref) => ref.page)).toEqual(expect.arrayContaining(['252', '254']));
    expect(naqib('saad-ibn-ubadah').disputed).toBeUndefined();
  });

  it("keeps each laqab's and title's sentences as the page prints them: one run of a page, or across a page turn, never words joined over a gap", async () => {
    const folders = loadModel('.');
    const people = allPeople();
    const told = people.flatMap((person) => [...person.laqab, ...person.titles]).filter((fact) => fact.sentences?.length);
    expect(told.length).toBeGreaterThan(0);
    const flat = (text: string) => matchForm(text).replace(/,/g, '،').replace(/\s+/gu, ' ');
    const pages = folders.flatMap((folder) => folder.units.flatMap((file) => {
      const main = file.spans.filter((span) => span.layer === 'MAIN').sort((a, b) => a.volume - b.volume || Number(a.page) - Number(b.page));
      const bodies = [...new Set(main.map((span) => locateSpanRecord(folder, span, '.').body))].map(flat);
      return [...bodies, ...bodies.slice(1).map((page, i) => `${bodies[i]} ${page}`)];
    }));
    for (const fact of told) {
      for (const sentence of fact.sentences!) {
        const run = flat(sentence);
        expect(pages.some((page) => page.includes(run)), `${fact.id}: ${sentence}`).toBe(true);
      }
    }
  }, 60_000);

  it('holds only people whose entry is converted, each value with its page', async () => {
    const people = allPeople();
    const zubayr = people.find((person) => person.slug === 'az-zubayr-ibn-al-awwam')!;
    // Children of Safiyyah's entry (al-Sa'ib) are named there but have no entry of their own, so they are not in the app.
    expect(people.some((person) => person.slug === 'as-saib-ibn-al-awwam')).toBe(false);
    expect(zubayr.entry).toMatchObject({ volume: 4, from: '41' });
    for (const fact of [zubayr.fullName!, ...zubayr.kunya, ...zubayr.titles, ...zubayr.virtues, ...zubayr.parents, ...zubayr.battles]) {
      expect(fact.refs.length).toBeGreaterThan(0);
    }
  }, 30_000);

  it('names who says each value, as the person the narrator is', async () => {
    const zubayr = allPeople().find((person) => person.slug === 'az-zubayr-ibn-al-awwam')!;
    expect(zubayr.islamAge.map((fact) => [fact.value, fact.by])).toEqual([[16, []], [8, ['عروة']]]);
    expect(zubayr.companionOf[0].by).toEqual(['الزبير بن العوام']);
    // A sayer with a converted entry and no catalog file is named by that entry, not by the narrator's word («عن أبيه»).
    const ibnUmar = allPeople().find((person) => person.slug === 'abdullah-ibn-umar')!;
    expect(ibnUmar.virtues.find((fact) => fact.text.includes('نِعْمَ الرَّجُلُ'))?.by).toEqual([ibnUmar.name]);
  }, 30_000);

  it('joins a tie stated in two entries into one, with both entries\' pages', async () => {
    const people = allPeople();
    const zubayr = people.find((person) => person.slug === 'az-zubayr-ibn-al-awwam')!;
    const safiyyah = people.find((person) => person.slug === 'safiyyah-bint-abd-al-muttalib')!;
    expect(zubayr.parents.find((link) => link.slug === safiyyah.slug)?.refs.map((ref) => ref.volume)).toEqual([4, 5, 5]);
    expect(safiyyah.children.map((link) => link.slug)).toContain('az-zubayr-ibn-al-awwam');
    expect(zubayr.parents.find((link) => link.slug === safiyyah.slug)?.inApp).toBe(true);
  }, 30_000);

  it('reads the fathers from the full name as printed', () => {
    expect(nasabOf('الزُّبَيْرُ بنُ العَوَّامِ بنِ خُوَيْلِدِ بنِ عَبْدِ العُزَّى، القُرَشِيُّ')).toEqual(['الزُّبَيْرُ', 'العَوَّامِ', 'خُوَيْلِدِ', 'عَبْدِ العُزَّى']);
    expect(nasabOf('محمد بن عبد الله بن عبد المطلب واسم عبد المطلب شيبة, ابن هاشم واسمه عمرو, ابن عبد مناف واسمه المغيرة، ابن قصي'))
      .toEqual(['محمد', 'عبد الله', 'عبد المطلب', 'هاشم', 'عبد مناف', 'قصي']);
    expect(nasabOf('عبد الله بن أبي طلحة زيد بن سهل')).toEqual(['عبد الله', 'أبي طلحة زيد', 'سهل']);
    expect(nasabOf('عبد الرحمن بن الحارث بن هشام')).toEqual(['عبد الرحمن', 'الحارث', 'هشام']);
    expect(nasabOf('صفية بنت شيبة بن عثمان')).toEqual(['صفية', 'شيبة', 'عثمان']);
    expect(nasabOf('أبو ثعلبة الخشني')).toEqual(['أبو ثعلبة']);
    // An aside between dashes is no name.
    expect(nasabOf('عبد الله بن سالم - وسالم هو الذي يقال له الحبلى، لعظم بطنه - بن غنم')).toEqual(['عبد الله', 'سالم', 'غنم']);
    // A kunya with a forefather before the name: the line starts at the name's own father.
    expect(nasabOf('أبو عبيدة بن الجراح عامر بن عبد الله بن الجراح بن هلال')).toEqual(['أبو عبيدة', 'عبد الله', 'الجراح', 'هلال']);
    expect(nasabOf('أبو سفيان بن حرب بن أمية')).toEqual(['أبو سفيان', 'حرب', 'أمية']);
    expect(nasabOf('أبو حذيفة بن عبد الله بن عتبة')).toEqual(['أبو حذيفة', 'عبد الله', 'عتبة']);
    // An aside whose names have more than one word, closed by «،» or by «بن».
    expect(nasabOf('أبو هريرة واسمه عبد الرحمن بن صخر')).toEqual(['أبو هريرة', 'صخر']);
    // A kunya after the father's name is no father («سليمان بن صرد أبو مطرف»); «بن أبي بسر» is.
    expect(nasabOf('سُلَيْمَانُ بنُ صُرَدٍ أَبُو مُطَرِّفٍ الخُزَاعِيُّ الكُوْفِيُّ')).toEqual(['سُلَيْمَانُ', 'صُرَدٍ']);
    expect(nasabOf('عَبْدُ اللهِ بنُ بُسْرِ بنِ أَبِي بُسْرٍ أَبُو صَفْوَانَ المَازِنِيُّ')).toEqual(['عَبْدُ اللهِ', 'بُسْرِ', 'أَبِي بُسْرٍ']);
    expect(nasabOf('علي بن أبي طالب واسم أبي طالب عبد مناف، ابن عبد المطلب')).toEqual(['علي', 'أبي طالب', 'عبد المطلب']);
    expect(nasabOf('عَبْدُ اللهِ بنُ أَبِي أَوْفَى عَلْقَمَةَ بنِ خَالِدِ')).toEqual(['عَبْدُ اللهِ', 'أَبِي أَوْفَى عَلْقَمَةَ', 'خَالِدِ']);
    expect(nasabOf('المِقْدَامُ بنُ مَعْدِ يْكَرِبَ بنِ عَمْرِو')).toEqual(['المِقْدَامُ', 'مَعْدِ يْكَرِبَ', 'عَمْرِو']);
    expect(nasabOf('العِرْبَاضُ بنُ سَارِيَةَ السُّلَمِيُّ')).toEqual(['العِرْبَاضُ', 'سَارِيَةَ']);
  });

  it('names another reading of a name in the nominative when the book prints it in the accusative', () => {
    // Ibn Umm Maktum: «وأما أهل العراق: فسموه عَمْراً» (Siyar 1/360) is «عمرو», never «عمر».
    expect(nominativeName('عَمْراً')).toBe('عَمْرو');
    expect(nominativeName('عَبْدُ اللهِ بنُ قَيْسٍ')).toBe('عَبْدُ اللهِ بنُ قَيْسٍ');
  });

  // Asma's son Awn is named by al-Waqidi and by al-Dhahabi on two pages (owner, 2027-01-02: the sheet ran them together).
  it('keeps the words, sayer and pages of each place that states a tie apart', () => {
    const awn = allPeople().find((person) => person.slug === 'asma-bint-umays')!.children.find((child) => child.slug === 'awn-ibn-jaafar')!;
    expect(awn.quotes!.length).toBeGreaterThan(1);
    expect(awn.quotes!.map((quote) => quote.by)).toEqual([['الواقدي'], ['الذهبي']]);
    expect(awn.quotes!.map((quote) => quote.text).join('» «')).toBe(awn.text);
    for (const quote of awn.quotes!) expect(quote.refs.length).toBeLessThan(awn.refs.length);
  });

  // see docs/person-identity.md: every tie to an ayah is a model assertion with the sentence it rests on.
  it('shows an ayah quote only as words that stand together on its printed pages: a gap the statement leaves is a new quote', async () => {
    const people = allPeople();
    const words = (text: string) => ` ${text.replace(/[^\p{L}\s]|[\u064B-\u065F\u0670]/gu, '').split(/\s+/u).filter(Boolean).join(' ')} `;
    const page = (volume: number, at: string) => readFileSync(`data/history/sources/siyar-alam-al-nubala-risalah/v${volume}/${at}.md`, 'utf8');
    const quotes = people.flatMap((person) => ayahAccounts(person.ayat)
      .filter((fact) => fact.text && fact.refs.length && fact.refs.every((ref) => !ref.work))
      .map((fact) => ({ slug: person.slug, fact })));
    expect(quotes.length).toBeGreaterThan(0);
    for (const { slug, fact } of quotes) {
      const pages = words([...new Set(fact.refs.map((ref) => `${ref.volume}/${ref.page}`))].sort()
        .map((at) => { const [volume, number] = at.split('/'); return page(Number(volume), number); }).join(' '));
      for (const quote of fact.text!.split('» «')) expect(pages, `${slug} ${fact.id}: ${quote}`).toContain(words(quote));
    }
  }, 30_000);

  it('gives a person only ayat the book ties him to in a model assertion', async () => {
    const people = allPeople();
    const units = new Map(loadModel('.').flatMap((folder) => folder.units.map((file) => [file.unit.id, file] as const)));
    const ties = people.flatMap((person) => ayahAccounts(person.ayat).map((fact) => ({ slug: person.slug, fact })));
    expect(ties.length).toBeGreaterThan(0);
    for (const { slug, fact } of ties) {
      const [unit, id] = fact.id!.split('#');
      const assertion = units.get(unit)?.assertions.find((one) => one.id === id);
      expect(assertion?.predicate, `${slug} ${fact.id}`).toBe(fact.kind === 'ABOUT' ? 'ABOUT_AYAH' : 'REVEALED_ABOUT');
      const ids = units.get(unit)!.identifications;
      const value = assertion!.value;
      const person = 'object' in value ? value.object : assertion!.subject;
      const verse = 'classified' in value ? value.classified : ids.find(i => i.mention === assertion!.subject)?.ayat;
      expect(verse, `${slug} ${fact.id}`).toBe(fact.value);
      expect(ids.filter(one => one.mention === person).map(one => one.agent), `${slug} ${fact.id}`).toContain(slug);
    }
  }, 30_000);
});
