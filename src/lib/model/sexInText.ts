// A person's sex as the book's own words around a mention give it (owner, 2026-12-04): «وأمه: سمية», «قريبة أخت الصديق»,
// «بنوه؛ المنذر، وحمزة»; a name that is «… بن …» or «… بنت …». Where no word says it, nothing is read: the app then
// names the tie with a word for either («ولده»), never as a man by default.
import { renderSpanRecord } from './render';
import { HARAKAT } from './span';
import type { WorkFolder } from './types';

export type Sex = 'MALE' | 'FEMALE';

const strip = (text: string) => text.replace(HARAKAT, '').replace(/ـ/gu, '');
// «بابنته» is «ابنته»; «لأمه» stays, since «أخوه لأمه زياد» says which side, not who «زياد» is.
const bare = (word: string) => word.replace(/^[وف](?=..)/u, '').replace(/^ب(?=(?:ابن|بنت|أخت|أخ|زوج|أم|أب))/u, '');
const words = (text: string) => text.split(/[\s،؛:,.()«»\-]+/u).filter(Boolean);

const BEFORE: Record<Sex, ReadonlySet<string>> = {
  FEMALE: new Set(['أمه', 'أمها', 'ابنته', 'ابنتها', 'بنته', 'بنتها', 'أخته', 'أختها', 'زوجته', 'والدته', 'امرأته']),
  // A name after «بن» or «بنت» is the father's. Known gap: Siyar also writes a mother so («معاذ بن عفراء», «شرحبيل بن
  // حسنة»); such a mother is caught only when another mention of hers disagrees, which stops the build.
  MALE: new Set(['أبوه', 'أبوها', 'أبيه', 'ابنه', 'ابنها', 'أخوه', 'أخوها', 'زوجها', 'والده', 'بن', 'بنت', 'ابنة']),
};
const AFTER: Record<Sex, ReadonlySet<string>> = {
  FEMALE: new Set(['بنت', 'ابنة', 'أخت', 'والدة', 'زوجة', 'امرأة']),
  MALE: new Set(['بن', 'ابن', 'أخو']),
};
// A list after its plural head word: «بنوه؛ المنذر، وحمزة». A dual («ابناه», «أخواها») is left out, since it may hold a
// sister or a daughter: «ابناه؛ مصعب بن شيبة، وصفية بنت شيبة»; so is a singular («وأمه: سمية، وزياد»).
const LIST_HEAD = new Map<string, Sex>([
  ...['بنوه', 'بنوها', 'بنيه', 'أبناؤه'].map((word) => [word, 'MALE'] as const),
  ...['بناته', 'أخواته'].map((word) => [word, 'FEMALE'] as const),
]);
// A list the book closes with what they are: «قتل محمد، ويحيى، وعبد الله، بنو ثابت».
const LIST_TAIL = /[،؛]\s*(بنو|بني|بنات)\s/u;
// «ابن عمه سعد» is a man whether «سعد» names the cousin or the uncle, «بنت عمته هند» a woman; the other two are not sure.
const COUSIN: Record<string, Sex> = { ابن: 'MALE', بنت: 'FEMALE', ابنة: 'FEMALE' };
const COUSIN_SIDE: Record<Sex, RegExp> = { MALE: /^(?:عم|خال)(?:ه|ها)$/u, FEMALE: /^(?:عمت|خالت)(?:ه|ها)$/u };
// A mention that is only a kin word («أمه», «ابن») says nothing of whom it is identified as.
const KIN_WORD = /^[وف]?(?:أم|أمه|أمها|أب|أبوه|أبوها|أبيه|أخوه|أخوها|أخته|أختها|زوجه|زوجها|زوجته|امرأته|والده|والدته|ابن|بنت)$/u;
// A mention that is a kin word and a name («ابن عمر», «أخت أبي جهل») is named by that word, whatever is round it.
const KIN_NAME: [RegExp, Sex][] = [[/^[وف]?(?:ابن|أخو)\s/u, 'MALE'], [/^[وف]?(?:بنت|ابنة|أخت|امرأة)\s/u, 'FEMALE']];
const WORD = /[^\s،؛:,.()«»\-]+/u;

function wordsSay(textBefore: string, textAfter: string): Sex[] {
  const prev = bare(new RegExp(`(${WORD.source})[\\s:؛]*$`, 'u').exec(textBefore)?.[1] ?? '');
  const next = new RegExp(`^[\\s؛]*(${WORD.source})`, 'u').exec(textAfter)?.[1] ?? '';
  const said: Sex[] = [];
  for (const sex of ['MALE', 'FEMALE'] as const) {
    if (BEFORE[sex].has(prev) || AFTER[sex].has(next)) said.push(sex);
  }
  const before = words(textBefore);
  const head = COUSIN[bare(before[before.length - 2] ?? '')];
  if (head && COUSIN_SIDE[head].test(prev)) said.push(head);
  return said;
}

function listSays(textBefore: string, textAfter: string): Sex | undefined {
  if (!/(?:[،؛:]|\sو)\s*$/u.test(textBefore)) {
    const tail = LIST_TAIL.exec(textAfter.split(/[.:]/u)[0]);
    return tail ? (tail[1] === 'بنات' ? 'FEMALE' : 'MALE') : undefined;
  }
  const segments = textBefore.split('.').at(-1)!.split(/[؛:]/u);
  for (let k = segments.length - 2; k >= 0; k--) {
    const head = words(segments[k]).slice(-2).map(bare).map((word) => LIST_HEAD.get(word)).find(Boolean);
    if (head) return head;
    if (words(segments[k]).length > 4) break;
  }
  const tail = LIST_TAIL.exec(textAfter.split(/[.:]/u)[0]);
  return tail ? (tail[1] === 'بنات' ? 'FEMALE' : 'MALE') : undefined;
}

/** What the words at one mention say of its person's sex: none, one, or both when they disagree. */
export function sexAtMention(text: string, exact: string, at: number): Sex[] {
  const name = strip(exact);
  if (KIN_WORD.test(name)) return [];
  const kin = KIN_NAME.find(([form]) => form.test(name));
  if (kin) return [kin[1]];
  if (/^[وف]?زوج\s/u.test(name)) return [];
  if (/(?:^|\s)(?:بنت|ابنة)\s|^و?أم\s/u.test(name)) return ['FEMALE'];
  if (/\s(?:بن|ابن)\s|^و?(?:أبو|أبي|أبا)\s/u.test(name)) return ['MALE'];
  const textBefore = strip(text.slice(0, at));
  const textAfter = strip(text.slice(at + exact.length));
  const said = wordsSay(textBefore, textAfter);
  if (said.length) return said;
  const listed = listSays(textBefore, textAfter);
  return listed ? [listed] : [];
}

/** Each person's sex as the words at their mentions give it, across every unit. Words that disagree stop the build. */
export function sexesInText(folders: WorkFolder[], root: string): Map<string, Sex> {
  const said = new Map<string, Set<Sex>>();
  for (const folder of folders) for (const file of folder.units) {
    const spans = new Map(file.spans.map((span) => [span.id, span]));
    for (const identification of file.identifications) {
      if (identification.status === 'REJECTED' || !identification.agent) continue;
      const mention = file.mentions.find((m) => m.id === identification.mention);
      const span = mention && spans.get(mention.parent);
      if (!mention || !span) continue;
      const text = renderSpanRecord(folder, span, root);
      let at = -1;
      for (let i = 0; i < mention.occurrence; i++) at = text.indexOf(mention.exact, at + 1);
      if (at < 0) continue;
      const sexes = said.get(identification.agent) ?? new Set<Sex>();
      for (const sex of sexAtMention(text, mention.exact, at)) sexes.add(sex);
      said.set(identification.agent, sexes);
    }
  }
  return settled(said);
}

/** One sex for each person; words that disagree stop the build. */
export function settled(said: ReadonlyMap<string, ReadonlySet<Sex>>): Map<string, Sex> {
  const read = new Map<string, Sex>();
  for (const [agent, sexes] of said) {
    if (sexes.size > 1) throw new Error(`${agent}: the book's words around its mentions say both man and woman`);
    const [sex] = sexes;
    if (sex) read.set(agent, sex);
  }
  return read;
}
