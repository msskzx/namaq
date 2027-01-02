import { nominativeName, nasabFromChild, nasabOf, parentSex, strip } from './nasab';
import { nominative, sayerName } from './reportLead';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isFullName } from '@shared/biographyEvidence';
import { bareName } from '@shared/tarajimLine';
import { OTHER_WORKS, TITLE_SPEAKER_AUTHOR, type AppPerson, type CousinSide, type PageRef, type PersonFact, type PersonLink, type PersonTitle, type TieQuote } from '@shared/tarajim';
import { identityRoot, loadIdentities, loadTitles, titleRoot } from '../catalog/identity';
import type { Catalog } from '../catalog/types';
import type { PersonTie } from './buildDatabase';
import { agentOfMention, type ProfileEntry as ModelEntry } from './profile';
import { locateSpanRecord, renderSpanRecord } from './render';
import { matchForm } from './span';
import type { WorkFolder } from './types';
import { quoteOf, SHARE_OPEN, sahihOfFact } from './sahihNotes';
import { sexesInText, type Sex } from './sexInText';

export { nasabFromChild, nasabOf } from './nasab';
// Shamela types Latin commas inside Arabic text; the app shows the Arabic mark.
const arabicCommas = (text: string) => text.replace(/,/g, '،');
// The book's author, marked so he is named only beside another sayer: alone, an empty line already reads as his.
const AUTHOR = '\u0000author';
/**
 * A one-word name printed in the accusative with tanwin («سموه عَمْراً») in the nominative: «عَمْرو». Only «عمرو» takes
 * tanwin of the two, since «عُمَر» is diptote, so a tanwin «عمر» is always «عمرو».
 */
export {nominativeName} from './nasab';
/**
 * A battle the book gives both ways (Sa'd ibn Ubadah at Badr: Urwah says he was there, Ibn Sa'd that he was not)
 * stays in both lists, each marked «على خلاف», with its own sayers.
 */
function attendance(battles: PersonLink[], absentFrom: PersonLink[]) {
  const both = new Set(battles.filter((b) => absentFrom.some((a) => a.slug === b.slug)).map((b) => b.slug));
  const mark = (link: PersonLink): PersonLink => (both.has(link.slug) ? { ...link, disputed: true } : link);
  return { battles: battles.map(mark), absentFrom: absentFrom.map(mark) };
}

/** The same page of the same book. */
const sameRef = (a: PageRef, b: PageRef) => a.volume === b.volume && a.page === b.page && a.work === b.work;

function mergeRefs(first: PageRef[], second: PageRef[]) {
  const refs = [...first];
  for (const ref of second) {
    const at = refs.findIndex(other => sameRef(other, ref));
    if (at < 0) refs.push(ref);
    else if (ref.judgments && refs[at].judgments !== ref.judgments) {
      refs[at] = { ...refs[at], judgments: [...refs[at].judgments ?? [], ...ref.judgments] };
    }
  }
  return refs;
}


export const NAME_VOWELS_FILE = 'data/graph/decisions/nameVowels.json';
export const NAME_VOWELS = (JSON.parse(readFileSync(NAME_VOWELS_FILE, 'utf8')) as { names: Record<string, { text: string; printed?: string; volume: number; page: string }[]> }).names;

// see docs/person-tarjama.md
export function vowelledName(person: AppPerson): Pick<AppPerson, 'vowelled'> | Record<string, never> {
  const name = bareName(person.name).split(' ');
  for (const fact of [person.fullName, ...(person.otherNames ?? []), ...person.kunya, ...person.laqab, ...person.nameVariants]) {
    const words = fact?.text.split(/\s+/u) ?? [];
    if (words.length < name.length || bareName(words.slice(0, name.length).join(' ')) !== name.join(' ')) continue;
    if (/[ًٌٍَِ]$/u.test(words[0]) && !/[ٌُ]$/u.test(words[0])) continue;
    const vowelled = words.slice(0, name.length).join(' ').replace(/[،,.]$/u, '');
    if (/[ً-ْ]/u.test(vowelled)) return { vowelled };
    break;
  }
  const elsewhere = NAME_VOWELS[person.slug];
  return elsewhere ? { vowelled: elsewhere.map(({ text }) => text).join(' ') } : {};
}

export type BiographyEntry = Omit<ModelEntry, 'origins' | 'identification' | 'parts'> & {
  virtue?: Pick<PersonFact, 'by' | 'isnad' | 'sahih'>;
};

export const VIRTUE_SAHIH_FILE = 'data/graph/decisions/virtueSahih.json';
const VIRTUE_SAHIH = JSON.parse(readFileSync(VIRTUE_SAHIH_FILE, 'utf8')) as { byNote: Record<string, string> };
export const VIRTUE_NOT_PRAISE_FILE = 'data/graph/decisions/virtueNotPraise.json';
// see docs/person-ties.md
export function cousinSide(entry: Pick<BiographyEntry,'word'>, own: boolean): Pick<PersonLink, 'kin'> {
  if (!entry.word) return {};
  const base: CousinSide = entry.word.kind === 'IBN_AMMA' || entry.word.kind === 'BINT_AMMA' ? 'amma' : 'amm';
  const ofLinked = own === (entry.word.of === 'object');
  return { kin: ofLinked || base === 'amm' ? base : 'khal' };
}

export function presentPeople(profiles: Map<string, BiographyEntry[]>, ties: PersonTie[], folders: WorkFolder[], catalog: Pick<Catalog, 'battles' | 'events'>, root = '.', identities = loadIdentities(join(root, identityRoot)), titleEntities = loadTitles(join(root, titleRoot))): AppPerson[] {
  const spans = new Map(folders.flatMap((folder) => folder.units.flatMap((file) => file.spans.map((span) => [span.id + '@' + file.unit.id, span] as const))));
  const units = new Map(folders.flatMap((folder) => folder.units.map((file) => [file.unit.id, file] as const)));
  const folderOf = new Map(folders.flatMap((folder) => folder.units.map((file) => [file.unit.id, folder] as const)));
  // Spans as the edition prints them: spans that follow on (a space or a page turn between them) are one run;
  // words the statement leaves out between two spans start a new run, so no run joins words the page does not.
  const spanRuns = (unit: string, ids: string[]) => {
    const from = units.get(unit)!;
    const folder = folderOf.get(unit)!;
    const runs: ReturnType<typeof locateSpanRecord>[][] = [];
    for (const id of ids) {
      const here = locateSpanRecord(folder, from.spans.find((span) => span.id === id)!, root);
      const last = runs.at(-1)?.at(-1);
      const followsOn = last && (last.key === here.key ? /^\s*$/u.test(last.body.slice(last.end, here.start))
        : /^\s*$/u.test(last.body.slice(last.end)) && /^\s*$/u.test(here.body.slice(0, here.start)));
      if (followsOn) runs.at(-1)!.push(here);
      else runs.push([here]);
    }
    return runs.map((run) => arabicCommas(run.map((one) => one.text).join(' ')));
  };
  const statementRuns = (entry: BiographyEntry) => units.get(entry.unit)!.statements
    .filter((s) => entry.statementIds.includes(s.id)).flatMap((s) => spanRuns(entry.unit, s.spans));
  // The sentence a tie rests on, as printed («غاب عن وقعة بدر في تجارة له بالشام…»).
  const statementTexts = (entry: BiographyEntry) => units.get(entry.unit)!.statements.filter((s) => entry.statementIds.includes(s.id))
    .map((s) => arabicCommas(s.spans.map((id) => renderSpanRecord(folderOf.get(entry.unit)!, units.get(entry.unit)!.spans.find((span) => span.id === id)!, root)).join(' ')));
  // Each statement is its own quote, set apart as merged ties are («…» «…»): a claim and the word on it do not run together.
  const sentence = (entry: BiographyEntry) => statementTexts(entry).join('» «');
  // see docs/data-pipelines.md
  const attendanceQuote = (entry: BiographyEntry) => {
    const texts = [...new Set(statementTexts(entry))];
    return texts.filter((text) => !texts.some((other) => other !== text && other.includes(text))).join('» «');
  };
  const withTheEnemy = (entry: BiographyEntry) => {
    const { assertions, identifications } = units.get(entry.unit)!;
    const value = assertions.find((each) => each.id === entry.assertionId)?.value;
    const beside = value && 'with' in value ? value.with : undefined;
    return beside !== undefined && !identifications.some((each) => each.mention === beside && each.agent && each.status !== 'REJECTED');
  };
  const battles = new Map(catalog.battles.map((battle) => [battle.slug, battle.name]));
  const events = new Map(catalog.events.map((event) => [event.slug, event.name]));
  // A person is in the app once an entry of their own is converted: the unit whose full name they are.
  const ownUnit = new Map([...profiles.entries()].flatMap(([slug, entries]) => {
    const name = entries.find(isFullName);
    return name ? [[slug, name.unit] as const] : [];
  }));
  const inApp = new Set(ownUnit.keys());
  const inText = sexesInText(folders, root);
  // A linked person's sex, for «أبوه» or «أمه»: the converted entry's own, else the identity record's, else what the book's
  // words around their mentions say. With none, the tie is named by a word for either.
  const sexOf = (other: string): { sex?: Sex } => {
    const stated = profiles.get(other)?.find((entry) => entry.predicate === 'SEX')?.classified ?? identities.get(other)?.sex?.value;
    if (stated === 'MALE' || stated === 'FEMALE') return { sex: stated };
    const read = inText.get(other);
    if (read) return { sex: read };
    const name = strip(identities.get(other)?.name ?? '');
    return /(^|\s)بنت\s|^أم\s/u.test(name) ? { sex: 'FEMALE' } : {};
  };
  // A name for someone the catalog does not hold yet: how an entry names them.
  const mentioned = new Map<string, string>();
  for (const file of units.values()) for (const identification of file.identifications) {
    const exact = file.mentions.find((m) => m.id === identification.mention)?.exact;
    if (identification.agent && exact && !mentioned.has(identification.agent)) mentioned.set(identification.agent, exact);
  }
  const byAssertion = new Map([...profiles.values()].flat().map((entry) => [`${entry.unit}#${entry.assertionId}`, entry]));
  const towards = new Map<string, PersonTie[]>();
  const seen = new Map([...profiles.keys()].map((slug, index) => [slug, index]));
  const sayer = (tie: PersonTie) => {
    const index = seen.get(tie.subject);
    if (index === undefined) throw new Error(`${tie.unit}#${tie.assertion}: the selected tie names ${tie.subject}, whom no profile holds (docs/data-pipelines.md)`);
    return index;
  };
  for (const tie of [...ties].sort((a, b) => sayer(a) - sayer(b))) towards.set(`${tie.object} ${tie.predicate}`, [...(towards.get(`${tie.object} ${tie.predicate}`) ?? []), tie]);
  const reverse = (slug: string, predicate: BiographyEntry['predicate']) => (towards.get(`${slug} ${predicate}`) ?? [])
    .map((tie) => {
      const entry = byAssertion.get(`${tie.unit}#${tie.assertion}`);
      if (!entry) throw new Error(`${tie.unit}#${tie.assertion}: the selected tie has no profile entry (docs/data-pipelines.md)`);
      return { other: tie.subject, entry };
    });

  // The Prophet's ﷺ wives are those his own entry gives as his (the nine he left, Zaynab bint Khuzaymah, Khadijah; Zad
  // al-Ma'ad's eleven). Another woman a book names is not shown as his wife on either page: al-Dhahabi brings them «للتعجب
  // لا للتقرير» (sira 2/495), and Ibn al-Qayyim says the scholars of the sira do not know them (Zad 1/110). Owner
  // 2026-11-19: what the book doubts is not taught.
  const CLOSED_SPOUSES = ['prophet-muhammad'];
  const ownSpouses = new Map(CLOSED_SPOUSES.map((slug) => [slug, new Set((profiles.get(slug) ?? [])
    .filter((entry) => entry.predicate === 'MARRIED' && entry.status !== 'DISPUTED' && entry.object).map((entry) => entry.object!))]));
  const shownSpouse = (slug: string) => (link: PersonLink) => {
    const closed = ownSpouses.get(slug) ?? ownSpouses.get(link.slug);
    const other = ownSpouses.has(slug) ? link.slug : slug;
    return !closed || closed.has(other);
  };

  const appName = (slug: string) => {
    const identity = identities.get(slug);
    if (!identity) throw new Error(`${slug} has an entry of their own but no identity record in ${identityRoot} (docs/person-identity.md)`);
    return strip(identity.name);
  };

  const all = [...ownUnit.entries()].map(([slug, unitId]) => {
    const entries = profiles.get(slug)!;
    const file = units.get(unitId)!;
    const refsOf = (entry: BiographyEntry): PageRef[] => {
      const from = units.get(entry.unit)!;
      const statements = from.statements.filter(s => entry.statementIds.includes(s.id));
      const ids = entry.spanIds.length ? entry.spanIds : statements.flatMap(s => s.spans);
      // A page of another book than the Siyar names its book (Zad al-Ma'ad 1/101), so the label does not read it as the Sira.
      const work = folderOf.get(entry.unit)!.work.slug;
      const named = work in OTHER_WORKS ? { work } : {};
      const pagesOfSpans = (keys: string[]) => keys.flatMap(id => {
        const span = spans.get(`${id}@${entry.unit}`);
        return span ? [{ volume: span.volume, page: span.page, ...named }] : [];
      });
      const pages = pagesOfSpans(ids);
      const refs = mergeRefs([], pages);
      if (entry.spanIds.length && statements.length > 1 && ['DEATH_DATE', 'DEATH_AGE', 'DEATH_PLACE_WORDING'].includes(entry.predicate)) {
        for (const statement of statements) {
          const support = pagesOfSpans(statement.spans);
          if (support.some(page => pages.some(value => sameRef(value, page)))) continue;
          for (const page of support) if (!refs.some(ref => sameRef(ref, page))) refs.push(page);
        }
      }
      if (entry.judgments && refs.length) refs[0] = { ...refs[0], judgments: entry.judgments };
      return refs;
    };
    const fact = (entry: BiographyEntry): PersonFact => ({
      ...sahihOf(entry),
      id: `${entry.unit}#${entry.assertionId}`,
      text: arabicCommas(entry.text),
      refs: refsOf(entry),
      // Who says it: the person the narrating mention is identified as («أبي» in Urwa's words is al-Zubayr), else its text.
      by: entry.virtue?.by ?? ((sayers) => (sayers.some((one) => one !== AUTHOR) ? [...new Set(sayers.map((one) => (one === AUTHOR ? TITLE_SPEAKER_AUTHOR : one)))] : []))(entry.statementIds.flatMap((id): string[] => {
        const from = units.get(entry.unit)!;
        const report = from.reports.find((r) => r.id === from.statements.find((s) => s.id === id)?.report);
        // Another book's author says it himself: he is named («ابن القيم»), since an empty line reads as al-Dhahabi.
        const other = OTHER_WORKS[folderOf.get(entry.unit)!.work.slug];
        if (report && 'workAuthor' in report.origin && other) return [other.author];
        // An unnamed view («وقيل», «غيره») names no one: the fact says so itself (`anonymous`).
        if (!report || report.voice === 'REPORTED_ANONYMOUS') return [];
        // The Siyar's own word beside a narrator's («إنما أوردته للتعجب») is al-Dhahabi's, and is named once another sayer is.
        if (!('mention' in report.origin)) return report.voice === 'AUTHOR' ? [AUTHOR] : [];
        const mention = report.origin.mention;
        const agent = agentOfMention(from, mention);
        const text = from.mentions.find((m) => m.id === mention)?.exact ?? '';
        // A sayer with a record («أبي أمامة», «أبيه» in Salim's words) reads by its name.
        return [agent && identities.has(agent) ? appName(agent) : sayerName(strip(text))];
      })),
      ...(entry.status === 'DISPUTED' && { disputed: true as const }),
      ...(entry.statementIds.length > 0 && entry.statementIds.every((id) => {
        const from = units.get(entry.unit)!;
        return from.reports.find((r) => r.id === from.statements.find((st) => st.id === id)?.report)?.voice === 'REPORTED_ANONYMOUS';
      }) && { anonymous: true as const }),
      ...(entry.parsed !== undefined && { value: entry.parsed }),
      ...(entry.classified !== undefined && { value: entry.classified }),
    });
    // The book's own words that bring a report in («وعن الزهري، قال:», «وقيل:»), as printed from the frame up to the report, in one sentence.
    const leadOf = (entry: BiographyEntry): Pick<PersonFact, 'lead'> => {
      if (entry.statementIds.length !== 1) return {};
      const from = units.get(entry.unit)!;
      const statement = from.statements.find((s) => s.id === entry.statementIds[0]);
      const report = from.reports.find((r) => r.id === statement?.report);
      const frame = report?.frame?.length === 1 ? from.spans.find((span) => span.id === report.frame![0]) : undefined;
      const firstId = (entry.spanIds.length ? entry.spanIds : statement?.spans ?? [])[0];
      const first = firstId ? from.spans.find((span) => span.id === firstId) : undefined;
      if (!frame || !first) return {};
      const folder = folderOf.get(entry.unit)!;
      const [said, told] = [locateSpanRecord(folder, frame, root), locateSpanRecord(folder, first, root)];
      if (said.key !== told.key || said.end > told.start || /[.؟!]/u.test(said.body.slice(said.end, told.start))) return {};
      const lead = matchForm(said.body.slice(said.start, told.start)).trimEnd();
      return lead ? { lead: arabicCommas(lead) } : {};
    };
    function sahihOf(entry: BiographyEntry): Pick<PersonFact, 'sahih'> {
      if (entry.virtue?.sahih) return { sahih: entry.virtue.sahih };
      if (entry.predicate !== 'REVEALED_ABOUT' && entry.predicate !== 'ABOUT_AYAH') return {};
      const id = `${entry.unit}#${entry.assertionId}`;
      const from = units.get(entry.unit)!;
      const ids = entry.spanIds.length ? entry.spanIds : from.statements.filter((s) => entry.statementIds.includes(s.id)).flatMap((s) => s.spans);
      // A report told with its chain is the one the editor's note gives: its hadith is shown whatever its wording (owner, 2026-12-13).
      const told = from.statements.some((s) => entry.statementIds.includes(s.id) && from.reports.find((r) => r.id === s.report)?.isnadSpan);
      const found = sahihOfFact(folderOf.get(entry.unit)!, ids.map((one) => from.spans.find((span) => span.id === one)!).filter(Boolean), entry.text, root, told ? 0 : undefined)
        .find((one) => one.open);
      // Below the usual share a note's number opens only once read and listed, so a later note cannot open a wrong hadith unseen.
      const open = found?.open && (found.open.share >= SHARE_OPEN || VIRTUE_SAHIH.byNote[id] === `${found.open.book} ${found.open.n}`) ? found : undefined;
      return open?.open ? { sahih: [open.open, ...open.others].map(quoteOf) } : {};
    }
    const of = (predicate: BiographyEntry['predicate'], role?: string) => entries.filter(entry => entry.predicate === predicate && entry.role === role);
    const facts = (predicate: BiographyEntry['predicate'], role?: string) => of(predicate, role).map(fact);
    // An ayah quote is its value's spans as printed: words left out between two spans start a new quote («…» «…»).
    const quoted = (entry: BiographyEntry): PersonFact => ({ ...fact(entry), text: spanRuns(entry.unit, entry.spanIds).join('» «') });
    // A laqab or title with the book's sentences that give it («فَتُدْعَى أَيْضاً: أُمَّ المَسَاكِيْنِ؛ لِكَثْرَةِ مَعْرُوْفِهَا»).
    const told = (entry: BiographyEntry): PersonFact => {
      const shown = fact(entry);
      const said = refsOf({ ...entry, spanIds: [] });
      return { ...shown, sentences: statementRuns(entry), refs: [...shown.refs, ...said.filter((ref) => !shown.refs.some((r) => sameRef(r, ref)))] };
    };
    // A name read from the text may be in the genitive or accusative («أبي العاص» after «بن»): it reads as a name.
    const nameOf = (other: string, mention?: string) => strip(identities.get(other)?.name ?? battles.get(other) ?? events.get(other) ?? nominative(strip(mention ?? mentioned.get(other) ?? other)));
    // A tie stated in more than one place (his entry and his mother's) is one tie with every page that states it.
    const kinOf = (seen: PersonLink, link: PersonLink) => {
      if (seen.kin && link.kin && seen.kin !== link.kin) throw new Error(`${slug} and ${link.slug}: one tie read «${seen.kin}» and «${link.kin}»`);
      return seen.kin ?? link.kin;
    };
    // Each place keeps its own words, sayer and pages; words another place already gives add only their sayer and pages.
    const quotesWith = (seen: PersonLink, link: PersonLink, sayers: (one: Pick<PersonFact, 'by'>) => string[]): TieQuote[] => {
      const quoteOf = (one: PersonLink): TieQuote => ({ text: one.text, by: one.by, refs: one.refs, ...(one.anonymous && { anonymous: true as const }) });
      const quotes = (seen.quotes ?? [quoteOf(seen)]).map((quote) => ({ ...quote, by: sayers(quote) }));
      const added = { ...quoteOf(link), by: sayers(link) };
      const same = quotes.find((quote) => quote.text.includes(added.text));
      if (!same) return [...quotes, added];
      return quotes.map((quote) => (quote === same ? { ...quote, by: [...new Set([...quote.by, ...added.by])], refs: mergeRefs(quote.refs, added.refs) } : quote));
    };
    const merge = (list: PersonLink[]) => {
      const merged = new Map<string, PersonLink>();
      for (const link of list) {
        const seen = merged.get(link.slug);
        // A tie one book states and another doubts («على قولين») stays doubted, whichever book is read first.
        // Each book's own words and sayer stay: an empty `by` is the Siyar's author, so he is named once another sayer joins.
        const sayers = (one: Pick<PersonFact, 'by'>) => (one.by.length ? one.by : [TITLE_SPEAKER_AUTHOR]);
        const by = seen && (seen.by.length || link.by.length) ? [...new Set([...sayers(seen), ...sayers(link)])] : seen?.by ?? [];
        const quotes = seen && quotesWith(seen, link, by.length ? sayers : (one) => one.by);
        merged.set(link.slug, seen ? {
          ...seen,
          ...(quotes && quotes.length > 1 && { quotes }),
          text: link.text && !seen.text.includes(link.text) ? `${seen.text}» «${link.text}` : seen.text,
          refs: mergeRefs(seen.refs, link.refs),
          by,
          ...((seen.disputed || link.disputed) && { disputed: true as const }),
          ...(kinOf(seen, link) && { kin: kinOf(seen, link) }),
        } : link);
      }
      return [...merged.values()];
    };
    const links = (predicate: BiographyEntry['predicate'], shown: (entry: BiographyEntry) => boolean = () => true, quote = sentence): PersonLink[] => of(predicate).flatMap((entry) => {
      if (!entry.object || !shown(entry)) return [];
      return [{ ...fact(entry), text: quote(entry), slug: entry.object, name: nameOf(entry.object, entry.objectMention), inApp: inApp.has(entry.object), ...sexOf(entry.object), ...cousinSide(entry, true) }];
    });
    const back = (predicate: BiographyEntry['predicate']): PersonLink[] => reverse(slug, predicate)
      .map(({ other, entry }) => ({ ...fact(entry), text: sentence(entry), slug: other, name: nameOf(other), inApp: inApp.has(other), ...sexOf(other), ...cousinSide(entry, false) }));
    // A title two passages give («الصادق» from Ibn Mas'ud, «الأمين» from al-Dhahabi) is one chip with both pages and sayers.
    const titles: PersonTitle[] = [];
    for (const entry of of('LAQAB')) {
      if (entry.classified === undefined) continue;
      const entity = titleEntities.get(entry.classified);
      if (!entity) throw new Error(`${slug}: the title «${entry.classified}» has no entity in ${titleRoot} (docs/person-identity.md)`);
      const title: PersonTitle = { ...told(entry), title: entity.slug, name: entity.name };
      const seen = titles.findIndex((other) => other.title === title.title);
      if (seen < 0) { titles.push(title); continue; }
      const kept = titles[seen];
      const merged: PersonTitle = { ...kept, text: `${kept.text}؛ ${title.text}`, sentences: [...new Set([...(kept.sentences ?? []), ...(title.sentences ?? [])])], refs: mergeRefs(kept.refs, title.refs), by: [...new Set([...kept.by, ...title.by])] };
      const { disputed, ...settled } = merged;
      titles[seen] = disputed && title.disputed ? merged : settled;
    }
    const [fullName, ...others] = facts('NAME', 'full');
    // A parent no word round their mentions sexes is the father when the child's printed name runs on to him («عدي بن
    // حاتم»), or when the tie's own sentence names him so («واسم أبيه: جحدر» «وقيل: بجدد»).

    const sex = of('SEX')[0]?.classified;
    const pages = file.spans.filter((span) => span.layer === 'MAIN');
    const sorted = [...pages].sort((a, b) => a.volume - b.volume || Number(a.page) - Number(b.page));
    return {
      slug,
      name: appName(slug),
      ...(sex === 'MALE' || sex === 'FEMALE' ? { sex: sex as 'MALE' | 'FEMALE' } : {}),
      entry: {
        unit: unitId, number: file.unit.numbers.printed, volume: sorted[0]?.volume ?? 0, from: sorted[0]?.page ?? '', to: sorted.at(-1)?.page ?? '',
        ...(sorted.length && sorted.at(-1)!.volume !== sorted[0].volume && { toVolume: sorted.at(-1)!.volume }),
      },
      ...(fullName && { fullName }),
      // The book's other readings of the name («وقيل: …», each with its sayer), shown after the heading's.
      ...(others.length > 0 && { otherNames: others.map((fact) => ({ ...fact, text: nominativeName(fact.text) })) }),
      nasab: fullName ? nasabOf(fullName.text) : [],
      kunya: of('KUNYA').map(told),
      laqab: of('LAQAB').filter(entry => entry.classified === undefined).map(told),
      nameVariants: facts('NAME', 'variant'),
      titles,
      appearance: of('APPEARANCE').map((entry) => ({ ...fact(entry), ...leadOf(entry) })),
      virtues: of('VIRTUE').map(entry => ({ ...fact(entry), ...entry.virtue?.isnad && { isnad: entry.virtue.isnad } })),
      islamAge: facts('ISLAM_AGE'),
      died: { year: facts('DEATH_DATE', 'year'), month: facts('DEATH_DATE', 'month'), age: facts('DEATH_AGE'), place: facts('DEATH_PLACE_WORDING') },
      parents: merge(links('CHILD_OF')).map((parent) => (parent.sex ? parent : { ...parent, ...parentSex(parent, fullName ? nasabOf(fullName.text) : []) })),
      children: merge(back('CHILD_OF')),
      siblings: merge([...links('SIBLING_OF'), ...back('SIBLING_OF')]),
      // A marriage is a man's and a woman's: a spouse no word sexes is the other of this person.
      spouses: merge([...links('MARRIED'), ...back('MARRIED')]).filter(shownSpouse(slug))
        .map((spouse) => (spouse.sex || (sex !== 'MALE' && sex !== 'FEMALE') ? spouse : { ...spouse, sex: sex === 'MALE' ? 'FEMALE' as const : 'MALE' as const })),
      cousins: merge([...links('PATERNAL_COUSIN'), ...back('PATERNAL_COUSIN')]).map((link) => {
        if (!link.kin) throw new Error(`${slug} and ${link.slug}: a cousin tie keeps no word (docs/person-ties.md)`);
        return link;
      }),
      companionOf: merge(links('COMPANION_OF')),
      ...attendance(merge(links('PARTICIPATED_IN', (entry) => !withTheEnemy(entry), attendanceQuote)),
        merge(of('ABSENT_FROM').flatMap((entry) => entry.object ? [{ ...fact(entry), text: attendanceQuote(entry), slug: entry.object, name: nameOf(entry.object, entry.objectMention), inApp: false }] : []))),
      ayat: [...Map.groupBy([
        ...of('REVEALED_ABOUT').map((entry) => ({ ...quoted(entry), kind: 'REVEALED_ABOUT' as const })),
        ...of('ABOUT_AYAH').map((entry) => ({ ...quoted(entry), kind: 'ABOUT' as const })),
      ], row => JSON.stringify([row.kind, row.value])).values()].map(([first, ...additional]) =>
        additional.length ? { ...first, additional } : first),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  // A title is shared when the converted entries give it to more than one person: «الفاروق» is one man's, «العشرة المبشرون بالجنة» a group's.
  const converted = new Map<string, number>();
  for (const person of all) for (const key of new Set(person.titles.map((title) => title.title))) converted.set(key, (converted.get(key) ?? 0) + 1);
  // A person is one sex on every page: what one tie or their own entry says holds on the others.
  const known = new Map<string, Sex>();
  const learn = (slug: string, sex?: Sex) => {
    if (!sex) return;
    if (known.has(slug) && known.get(slug) !== sex) throw new Error(`${slug}: one page reads a man and another a woman`);
    known.set(slug, sex);
  };
  for (const person of all) {
    learn(person.slug, person.sex);
    for (const link of [...person.parents, ...person.children, ...person.siblings, ...person.spouses, ...person.cousins, ...person.companionOf]) learn(link.slug, link.sex);
  }
  const sexed = (link: PersonLink): PersonLink => (link.sex || !known.has(link.slug) ? link : { ...link, sex: known.get(link.slug) });
  const bySlug = new Map(all.map((person) => [person.slug, person]));
  return all.map((person) => ({
    ...person,
    ...vowelledName(person),
    ...nasabFromChild(person, bySlug),
    parents: person.parents.map(sexed),
    children: person.children.map(sexed),
    siblings: person.siblings.map(sexed),
    spouses: person.spouses.map(sexed),
    cousins: person.cousins.map(sexed),
    titles: person.titles.map((title) => ((converted.get(title.title) ?? 0) > 1 ? { ...title, shared: true as const } : title)),
  }));
}
