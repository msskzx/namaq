// The phone app's people (owner, 2026-11-18): the app reads only the new model, so a person is in the app once the
// entry is converted under data/works. Each value keeps the book's words, its pages and who says it.
// scripts/model/buildAppPeople.ts writes shared/data/tarajim/people.json; shared/tarajim.ts has the shape.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bareName } from '@shared/tarajimLine';
import { OTHER_WORKS, PROPHET_NAME, TITLE_SPEAKER_AUTHOR, type AppPerson, type CousinSide, type PageRef, type PersonFact, type PersonLink, type PersonTitle } from '@shared/tarajim';
import { identityRoot, loadIdentities, loadTitles, titleRoot } from '../catalog/identity';
import type { Catalog } from '../catalog/types';
import { personTies, withDatabase, type PersonTie } from './buildDatabase';
import { loadModel } from './load';
import { agentOfMention, profilesFromModel, type ProfileEntry } from './profile';
import { locateSpanRecord, renderSpanRecord } from './render';
import { matchForm } from './span';
import type { SpanRecord, WorkFolder } from './types';
import { loadStorePage } from '../history/sourceStore';
import { quoteOf, SHARE_OPEN, sahihByNumber, sahihOfFact } from './sahihNotes';
import type { SahihBook } from '../catalog/sahihText';
import { sexesInText, type Sex } from './sexInText';

const IBN = /^(?:ابن|بن|بنت|ابنة)$/u;
// A nisba after the last name («الهاشمية», «القرشي») is not a father.
const KUNYA = /^(?:أبو|ابو|أم|ام)$/u;
/** The first word of a name of two words: «عبد الله», «أبي طالب». */
const COMPOUND = /^(?:عبد|أبي|ابي|أبو|ابو|أم|ام|ذي|ذو)$/u;
const NISBA = /^ال\S+(?:ي|ية)$/u;
const strip = (text: string) => text.replace(/[ً-ْٰـ]/g, '');
// Shamela types Latin commas inside Arabic text; the app shows the Arabic mark.
const arabicCommas = (text: string) => text.replace(/,/g, '،');
// A one-word sayer printed in the accusative after «سمعت» («سمعت أنسا») is named in the nominative: «أنس».
// Names that end in a long alif or a hamza («زكريا», «عطاء») are left as printed.
// The book's author, marked so he is named only beside another sayer: alone, an empty line already reads as his.
const AUTHOR = '\u0000author';
/**
 * A one-word name printed in the accusative with tanwin («سموه عَمْراً») in the nominative: «عَمْرو». Only «عمرو» takes
 * tanwin of the two, since «عُمَر» is diptote, so a tanwin «عمر» is always «عمرو».
 */
export const nominativeName = (text: string) => {
  const m = /^([^\s]+?)(?:ًا|اً)$/u.exec(text.trim());
  if (!m) return text;
  return strip(m[1]) === 'عمر' ? `${m[1]}و` : m[1];
};
// A kunya after «عن» or «حدثنا» («عن أبي هريرة») is named as it is said alone: «أبو هريرة».
const nominative = (text: string) => text.replace(/^(?:أبي|أبا|ابي|ابا)(?=\s)/u, 'أبو').replace(/^(?:ذي|ذا)(?=\s)/u, 'ذو');
const sayerName = (text: string) => nominative(/^[^\s]{2,}[^\sيءى]ا$/u.test(text) ? text.slice(0, -1) : text);

/**
 * The fathers in a full name as printed, from the person up: «الزبير بن العوام بن خويلد» → الزبير، العوام، خويلد.
 * The book's asides are not fathers: «واسمه عمرو» after a name, «واسم عبد المطلب شيبة», and a nisba («القرشي»).
 */
/** A person with no catalog entry is named by the name and the father, as the book does: «عبد الله بن أبي طلحة». */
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

export function shortName(nasab: string[], sex?: string) {
  return nasab.slice(0, 2).join(sex === 'FEMALE' ? ' بنت ' : ' بن ');
}

export function nasabOf(fullName: string) {
  // «،» stays a word: the book closes an aside with it. An aside between dashes («بن سالم - وسالم هو الذي يقال له
  // الحبلى - بن غنم») is no name.
  const words = fullName.replace(/\s[-–]\s[^-–]*\s[-–]\s/gu, ' ').replace(/[.]/gu, ' ').replace(/[،,]/gu, ' ، ').trim().split(/\s+/u).filter(Boolean);
  const names: string[][] = [[]];
  for (let i = 0; i < words.length; i += 1) {
    const bare = strip(words[i]);
    if (bare === '،') continue;
    // An aside runs to the next «،» or «بن», however many words the names in it have.
    if (bare === 'واسمه' || bare === 'واسمها' || bare === 'واسم') {
      while (i + 1 < words.length && words[i + 1] !== '،' && !IBN.test(strip(words[i + 1]))) i += 1;
      continue;
    }
    // A kunya after a father's name is not a father either: «سليمان بن صرد أبو مطرف الخزاعي».
    // Only the nominative «أبو» marks it; inside a nasab a father is «بن أبي …».
    if (/^[أا]بو$/u.test(bare) && names.length > 1 && names[names.length - 1].length > 0) {
      while (i + 1 < words.length && words[i + 1] !== '،' && !IBN.test(strip(words[i + 1]))) i += 1;
      continue;
    }
    if (IBN.test(bare)) names.push([]);
    else if (!(names[names.length - 1].length > 0 && NISBA.test(bare))) names[names.length - 1].push(words[i]);
  }
  // A heading that opens with a kunya and a forefather before the name («أبو عبيدة بن الجراح عامر بن عبد الله»): «بن
  // الجراح» there is the shorthand, not the father, so the line goes on from the name's own fathers.
  if (names.length > 2 && KUNYA.test(strip(names[0][0] ?? '')) && names[1].length > 1 && !COMPOUND.test(strip(names[1][0]))) names.splice(1, 1);
  // A name with no «بن» at all (al-Abbas's entry is headed «العباس عم رسول الله») names no fathers: the name alone.
  // A kunya stays whole («أبو ثعلبة الخشني» is «أبو ثعلبة»).
  if (names.length === 1) return words.length ? [KUNYA.test(strip(words[0])) && words[1] ? `${words[0]} ${words[1]}` : words[0]] : [];
  return names.map((name) => name.join(' ')).filter(Boolean);
}

// The name as al-Dhahabi vowels it (owner, 2026-12-06: names follow the book's vowelling): the words that open his own
// line, or another of his names, when they are the name itself. A line in the genitive or accusative («جَعْفَرِ بنِ …»,
// read after a word before it) is no heading, and a name the book never opens a line with stays as it is.
export function vowelledName(person: AppPerson): Pick<AppPerson, 'vowelled'> | Record<string, never> {
  const name = bareName(person.name).split(' ');
  for (const fact of [person.fullName, ...(person.otherNames ?? []), ...person.kunya, ...person.laqab, ...person.nameVariants]) {
    const words = fact?.text.split(/\s+/u) ?? [];
    if (words.length < name.length || bareName(words.slice(0, name.length).join(' ')) !== name.join(' ')) continue;
    if (/[ًٌٍَِ]$/u.test(words[0]) && !/[ٌُ]$/u.test(words[0])) continue;
    const vowelled = words.slice(0, name.length).join(' ').replace(/[،,.]$/u, '');
    return /[ً-ْ]/u.test(vowelled) ? { vowelled } : {};
  }
  return {};
}

const bareNasab = (nasab: string[]) => nasab.map((name) => strip(name));

// Al-Dhahabi gives a family's nasab once, in the first entry of the family, and does not repeat it: Suhayl ibn Amr's
// own entry reads «سُهَيْلُ بنُ عَمْرٍو», his son Abu Jandal's, two entries before, runs on to Fihr. A line that is only
// the name reads on in a child's line, as printed there (its case endings kept), with that child's page. The cut ends
// at the chain's last father: a nisba after it («الهَاشِمِيُّ», in the child's case) is the child's.
export function nasabFromChild(person: AppPerson, people: Map<string, AppPerson>): Pick<AppPerson, 'fullName' | 'nasab'> | Record<string, never> {
  if (!person.fullName || bareName(person.fullName.text) !== bareName(person.name)) return {};
  const own = bareNasab(person.nasab);
  for (const link of person.children) {
    const child = people.get(link.slug)?.fullName;
    if (!child) continue;
    const words = child.text.split(/\s+/u);
    const ibn = words.findIndex((word) => IBN.test(strip(word)));
    if (ibn < 0) continue;
    const childNasab = nasabOf(child.text);
    const last = strip(childNasab.at(-1) ?? '').split(' ').at(-1);
    const tail = words.slice(ibn + 1);
    while (tail.length && strip(tail.at(-1)!) !== last) tail.pop();
    const text = tail.join(' ');
    const nasab = nasabOf(text);
    const read = bareNasab(nasab);
    if (nasab.length <= own.length || own.some((name, i) => read[i] !== name)) continue;
    if (bareNasab(childNasab).slice(1).join(' ') !== read.join(' ')) continue;
    return { fullName: { ...child, text }, nasab };
  }
  return {};
}

export const VIRTUE_SAHIH_FILE = 'shared/data/tarajim/virtueSahih.json';
const VIRTUE_SAHIH = JSON.parse(readFileSync(VIRTUE_SAHIH_FILE, 'utf8')) as { sayings: Record<string, { book: SahihBook; n: number }>; siyar: Record<string, string>; byNote: Record<string, string> };
export const VIRTUE_NOT_PRAISE_FILE = 'shared/data/tarajim/virtueNotPraise.json';
const NOT_PRAISE = new Set(Object.keys((JSON.parse(readFileSync(VIRTUE_NOT_PRAISE_FILE, 'utf8')) as { plain: Record<string, string> }).plain));
const OPENING_MARK = /[\s(«"]+$/u;
const PAGES_A_LEAD_RUNS = 2;
const SAHIH_PREDICATES = new Set<ProfileEntry['predicate']>(['virtue', 'REVEALED_ABOUT', 'ABOUT_AYAH']);

// see docs/person-ties.md
export function cousinSide(entry: Pick<ProfileEntry,'word'>, own: boolean): Pick<PersonLink, 'kin'> {
  if (!entry.word) return {};
  const base: CousinSide = entry.word.kind === 'IBN_AMMA' || entry.word.kind === 'BINT_AMMA' ? 'amma' : 'amm';
  const ofLinked = own === (entry.word.of === 'object');
  return { kin: ofLinked || base === 'amm' ? base : 'khal' };
}

type Located = ReturnType<typeof locateSpanRecord>;

// see docs/person-tarjama.md
function reportLead(root: string, folder: WorkFolder, chain: SpanRecord, first: SpanRecord, said: Located, told: Located): string | undefined {
  if (said.key === told.key) return said.end <= told.start ? said.body.slice(said.start, told.start) : undefined;
  const [fromPage, toPage] = [Number(chain.page), Number(first.page)];
  if (!(toPage > fromPage && toPage - fromPage <= PAGES_A_LEAD_RUNS)) return undefined;
  const witness = folder.witnesses.find((w) => w.edition === chain.edition)!;
  const between = Array.from({ length: toPage - fromPage - 1 }, (_, i) => loadStorePage(root, witness.slug, chain.volume, String(fromPage + 1 + i))?.body);
  if (between.some((body) => body == null)) return undefined;
  return [said.body.slice(said.start), ...between, told.body.slice(0, told.start)].join(' ');
}

export function appPeople(catalog: Catalog, folders: WorkFolder[] = loadModel('.'), root = '.', identities = loadIdentities(join(root, identityRoot)), titleEntities = loadTitles(join(root, titleRoot)), ties = withDatabase(catalog, personTies)): AppPerson[] {
  const profiles = profilesFromModel(folders, root);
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
  const statementRuns = (entry: ProfileEntry) => units.get(entry.unit)!.statements
    .filter((s) => entry.statementIds.includes(s.id)).flatMap((s) => spanRuns(entry.unit, s.spans));
  // The sentence a tie rests on, as printed («غاب عن وقعة بدر في تجارة له بالشام…»).
  const statementTexts = (entry: ProfileEntry) => units.get(entry.unit)!.statements.filter((s) => entry.statementIds.includes(s.id))
    .map((s) => arabicCommas(s.spans.map((id) => renderSpanRecord(folderOf.get(entry.unit)!, units.get(entry.unit)!.spans.find((span) => span.id === id)!, root)).join(' ')));
  // Each statement is its own quote, set apart as merged ties are («…» «…»): a claim and the word on it do not run together.
  const sentence = (entry: ProfileEntry) => statementTexts(entry).join('» «');
  // see docs/data-pipelines.md
  const attendanceQuote = (entry: ProfileEntry) => {
    const texts = [...new Set(statementTexts(entry))];
    return texts.filter((text) => !texts.some((other) => other !== text && other.includes(text))).join('» «');
  };
  const withTheEnemy = (entry: ProfileEntry) => {
    const { assertions, identifications } = units.get(entry.unit)!;
    const value = assertions.find((each) => each.id === entry.assertionId)?.value;
    const beside = value && 'with' in value ? value.with : undefined;
    return beside !== undefined && !identifications.some((each) => each.mention === beside && each.agent && each.status !== 'REJECTED');
  };
  const battles = new Map(catalog.battles.map((battle) => [battle.slug, battle.name]));
  const events = new Map(catalog.events.map((event) => [event.slug, event.name]));
  // A person is in the app once an entry of their own is converted: the unit whose full name they are.
  const ownUnit = new Map([...profiles.entries()].flatMap(([slug, entries]) => {
    const name = entries.find((entry) => entry.predicate === 'name.full');
    return name ? [[slug, name.unit] as const] : [];
  }));
  const inApp = new Set(ownUnit.keys());
  const inText = sexesInText(folders, root);
  // A linked person's sex, for «أبوه» or «أمه»: the converted entry's own, else the identity record's, else what the book's
  // words around their mentions say. With none, the tie is named by a word for either.
  const sexOf = (other: string): { sex?: Sex } => {
    const stated = profiles.get(other)?.find((entry) => entry.predicate === 'sex')?.classified ?? identities.get(other)?.sex?.value;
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
  // Links others' entries state toward this person (their CHILD_OF is this person's child, and so on), from the build
  // database's person_tie view, in the order the profiles meet their sayers.
  const byAssertion = new Map([...profiles.values()].flat().map((entry) => [`${entry.unit}#${entry.assertionId}`, entry]));
  const towards = new Map<string, PersonTie[]>();
  const seen = new Map([...profiles.keys()].map((slug, index) => [slug, index]));
  const sayer = (tie: PersonTie) => {
    const index = seen.get(tie.subject);
    if (index === undefined) throw new Error(`${tie.unit}#${tie.assertion}: the build database's person_tie row names ${tie.subject}, whom no profile holds (docs/data-pipelines.md)`);
    return index;
  };
  for (const tie of [...ties].sort((a, b) => sayer(a) - sayer(b))) towards.set(`${tie.object} ${tie.predicate}`, [...(towards.get(`${tie.object} ${tie.predicate}`) ?? []), tie]);
  const reverse = (slug: string, predicate: ProfileEntry['predicate']) => (towards.get(`${slug} ${predicate}`) ?? [])
    .map((tie) => {
      const entry = byAssertion.get(`${tie.unit}#${tie.assertion}`);
      if (!entry) throw new Error(`${tie.unit}#${tie.assertion}: the build database's person_tie row has no profile entry (docs/data-pipelines.md)`);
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
    const refsOf = (entry: ProfileEntry): PageRef[] => {
      const from = units.get(entry.unit)!;
      const ids = entry.spanIds.length ? entry.spanIds : from.statements.filter((s) => entry.statementIds.includes(s.id)).flatMap((s) => s.spans);
      // A page of another book than the Siyar names its book (Zad al-Ma'ad 1/101), so the label does not read it as the Sira.
      const work = folderOf.get(entry.unit)!.work.slug;
      const named = work in OTHER_WORKS ? { work } : {};
      const pages = ids.map((id) => spans.get(`${id}@${entry.unit}`)).filter((span) => span !== undefined).map((span) => ({ volume: span.volume, page: span.page, ...named }));
      return pages.filter((ref, index) => pages.findIndex((other) => sameRef(other, ref)) === index);
    };
    const fact = (entry: ProfileEntry): PersonFact => ({
      ...sahihOf(entry),
      id: `${entry.unit}#${entry.assertionId}`,
      text: arabicCommas(entry.text),
      refs: refsOf(entry),
      // Who says it: the person the narrating mention is identified as («أبي» in Urwa's words is al-Zubayr), else its text.
      by: ((sayers) => (sayers.some((one) => one !== AUTHOR) ? [...new Set(sayers.map((one) => (one === AUTHOR ? TITLE_SPEAKER_AUTHOR : one)))] : []))(entry.statementIds.flatMap((id): string[] => {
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
      ...(entry.status === 'LEGACY' && { legacy: true as const }),
      ...(entry.status === 'DISPUTED' && { disputed: true as const }),
      ...(entry.statementIds.length > 0 && entry.statementIds.every((id) => {
        const from = units.get(entry.unit)!;
        return from.reports.find((r) => r.id === from.statements.find((st) => st.id === id)?.report)?.voice === 'REPORTED_ANONYMOUS';
      }) && { anonymous: true as const }),
      ...(entry.parsed !== undefined && { value: entry.parsed }),
      ...(entry.classified !== undefined && { value: entry.classified }),
    });
    // The book's own words that bring a report in («وعن الزهري، قال:», «وقيل:»), as printed from the frame up to the report, in one sentence.
    const leadOf = (entry: ProfileEntry): Pick<PersonFact, 'lead'> => {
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
    // A transmitted report's chain as printed, from its first word up to the saying («…، عن مجاهد، قال:»), shown above it
    // as on the hadith pages (owner, 2026-12-12); only when nothing but the words that bring the saying in stand between.
    const isnadOf = (entry: ProfileEntry): Pick<PersonFact, 'isnad'> => {
      if (entry.statementIds.length !== 1) return {};
      const from = units.get(entry.unit)!;
      const statement = from.statements.find((s) => s.id === entry.statementIds[0]);
      const report = from.reports.find((r) => r.id === statement?.report);
      const chain = report?.isnadSpan ? from.spans.find((span) => span.id === report.isnadSpan) : undefined;
      const firstId = (entry.spanIds.length ? entry.spanIds : statement?.spans ?? [])[0];
      const first = firstId ? from.spans.find((span) => span.id === firstId) : undefined;
      if (!chain || !first || chain.layer !== 'MAIN' || first.layer !== 'MAIN' || chain.volume !== first.volume) return {};
      const folder = folderOf.get(entry.unit)!;
      const [said, told] = [locateSpanRecord(folder, chain, root), locateSpanRecord(folder, first, root)];
      const lead = reportLead(root, folder, chain, first, said, told);
      return lead === undefined ? {} : { isnad: arabicCommas(matchForm(lead).replace(OPENING_MARK, '').trim()) };
    };
    // A report the Sahih gives, in its words (owner, 2026-11-25): virtues and what was revealed about him, the sayings
    // the page quotes; a name, a date or a tie stays al-Dhahabi's.
    function sahihOf(entry: ProfileEntry): Pick<PersonFact, 'sahih'> {
      if (!SAHIH_PREDICATES.has(entry.predicate)) return {};
      const id = `${entry.unit}#${entry.assertionId}`;
      if (VIRTUE_SAHIH.siyar[id]) return {};
      const read = VIRTUE_SAHIH.sayings[id];
      if (read) {
        const quote = sahihByNumber(read.book, read.n, entry.text);
        if (!quote) throw new Error(`${id}: ${read.book} ${read.n} does not hold its words (${VIRTUE_SAHIH_FILE})`);
        return { sahih: [quote] };
      }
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
    const of = (predicate: ProfileEntry['predicate']) => entries.filter((entry) => entry.predicate === predicate);
    const facts = (predicate: ProfileEntry['predicate']) => of(predicate).map(fact);
    // An ayah quote is its value's spans as printed: words left out between two spans start a new quote («…» «…»).
    const quoted = (entry: ProfileEntry): PersonFact => ({ ...fact(entry), text: spanRuns(entry.unit, entry.spanIds).join('» «') });
    // A laqab or title with the book's sentences that give it («فَتُدْعَى أَيْضاً: أُمَّ المَسَاكِيْنِ؛ لِكَثْرَةِ مَعْرُوْفِهَا»).
    const told = (entry: ProfileEntry): PersonFact => {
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
    const merge = (list: PersonLink[]) => {
      const merged = new Map<string, PersonLink>();
      for (const link of list) {
        const seen = merged.get(link.slug);
        // A tie one book states and another doubts («على قولين») stays doubted, whichever book is read first.
        // Each book's own words and sayer stay: an empty `by` is the Siyar's author, so he is named once another sayer joins.
        const sayers = (one: PersonLink) => (one.by.length ? one.by : [TITLE_SPEAKER_AUTHOR]);
        const by = seen && (seen.by.length || link.by.length) ? [...new Set([...sayers(seen), ...sayers(link)])] : seen?.by ?? [];
        merged.set(link.slug, seen ? {
          ...seen,
          text: link.text && !seen.text.includes(link.text) ? `${seen.text}» «${link.text}` : seen.text,
          refs: [...seen.refs, ...link.refs.filter((ref) => !seen.refs.some((r) => sameRef(r, ref)))],
          by,
          ...((seen.disputed || link.disputed) && { disputed: true as const }),
          ...(kinOf(seen, link) && { kin: kinOf(seen, link) }),
        } : link);
      }
      return [...merged.values()];
    };
    const links = (predicate: ProfileEntry['predicate'], shown: (entry: ProfileEntry) => boolean = () => true, quote = sentence): PersonLink[] => of(predicate).flatMap((entry) => {
      if (!entry.object || !shown(entry)) return [];
      return [{ ...fact(entry), text: quote(entry), slug: entry.object, name: nameOf(entry.object, entry.objectMention), inApp: inApp.has(entry.object), ...sexOf(entry.object), ...cousinSide(entry, true) }];
    });
    const back = (predicate: ProfileEntry['predicate']): PersonLink[] => reverse(slug, predicate)
      .map(({ other, entry }) => ({ ...fact(entry), text: sentence(entry), slug: other, name: nameOf(other), inApp: inApp.has(other), ...sexOf(other), ...cousinSide(entry, false) }));
    // A title two passages give («الصادق» from Ibn Mas'ud, «الأمين» from al-Dhahabi) is one chip with both pages and sayers.
    const titles: PersonTitle[] = [];
    for (const entry of of('title')) {
      const entity = titleEntities.get(entry.classified ?? '');
      if (!entity) throw new Error(`${slug}: the title «${entry.classified}» has no entity in ${titleRoot} (docs/person-identity.md)`);
      const title: PersonTitle = { ...told(entry), title: entity.slug, name: entity.name };
      const seen = titles.findIndex((other) => other.title === title.title);
      if (seen < 0) { titles.push(title); continue; }
      const kept = titles[seen];
      const merged: PersonTitle = { ...kept, text: `${kept.text}؛ ${title.text}`, sentences: [...new Set([...(kept.sentences ?? []), ...(title.sentences ?? [])])], refs: [...kept.refs, ...title.refs.filter((ref) => !kept.refs.some((r) => sameRef(r, ref)))], by: [...new Set([...kept.by, ...title.by])] };
      const { disputed, ...settled } = merged;
      titles[seen] = disputed && title.disputed ? merged : settled;
    }
    const fullName = facts('name.full')[0];
    // A parent no word round their mentions sexes is the father when the child's printed name runs on to him («عدي بن
    // حاتم»), or when the tie's own sentence names him so («واسم أبيه: جحدر» «وقيل: بجدد»).
    const parentSex = (parent: PersonLink, nasab: string[]): { sex?: Sex } => {
      if (nasab.length > 1 && strip(parent.name).split(/\s+/u)[0] === strip(nasab[1])) return { sex: 'MALE' };
      const said = strip(parent.text);
      const father = /(?:^|\s)و?(?:أبيه|أبوه|أبيها|أبوها)(?=[\s:،؛]|$)/u.test(said);
      const mother = /(?:^|\s)و?(?:أمه|أمها)(?=[\s:،؛]|$)/u.test(said);
      return father === mother ? {} : { sex: father ? 'MALE' : 'FEMALE' };
    };
    const sex = of('sex')[0]?.classified;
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
      ...(facts('name.full').length > 1 && { otherNames: facts('name.full').slice(1).map((fact) => ({ ...fact, text: nominativeName(fact.text) })) }),
      nasab: fullName ? nasabOf(fullName.text) : [],
      kunya: of('name.kunya').map(told),
      laqab: of('name.laqab').map(told),
      nameVariants: facts('name.variant'),
      titles,
      appearance: of('appearance').map((entry) => ({ ...fact(entry), ...leadOf(entry) })),
      virtues: of('virtue').filter((entry) => !NOT_PRAISE.has(`${entry.unit}#${entry.assertionId}`)).map((entry) => ({ ...fact(entry), ...isnadOf(entry) })).filter((one) => !one.by.includes(PROPHET_NAME) || one.sahih),
      islamAge: facts('islam.age'),
      died: { year: facts('died.year'), month: facts('died.month'), age: facts('died.age'), place: facts('died.place') },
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
      ayat: [
        ...of('REVEALED_ABOUT').map((entry) => ({ ...quoted(entry), kind: 'REVEALED_ABOUT' as const })),
        ...of('ABOUT_AYAH').map((entry) => ({ ...quoted(entry), kind: 'ABOUT' as const })),
      ],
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
