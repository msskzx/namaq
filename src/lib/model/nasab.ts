import { bareName } from '../../../shared/tarajimLine';
import { plain as strip } from '../../../shared/quiz/personName';
export { strip };

export const IBN = /^(?:ابن|بن|بنت|ابنة)$/u;
const KUNYA = /^(?:أبو|ابو|أم|ام)$/u;
const COMPOUND = /^(?:عبد|أبي|ابي|أبو|ابو|أم|ام|ذي|ذو)$/u;
const NISBA = /^ال\S+(?:ي|ية)$/u;

export function nasabOf(fullName: string) {
  const words = fullName.replace(/\s[-–]\s[^-–]*\s[-–]\s/gu, ' ').replace(/[.]/gu, ' ').replace(/[،,]/gu, ' ، ').trim().split(/\s+/u).filter(Boolean);
  const names: string[][] = [[]];
  for (let i = 0; i < words.length; i += 1) {
    const bare = strip(words[i]);
    if (bare === '،') continue;
    if (bare === 'واسمه' || bare === 'واسمها' || bare === 'واسم') {
      while (i + 1 < words.length && words[i + 1] !== '،' && !IBN.test(strip(words[i + 1]))) i += 1;
      continue;
    }
    if (/^[أا]بو$/u.test(bare) && names.length > 1 && names[names.length - 1].length > 0) {
      while (i + 1 < words.length && words[i + 1] !== '،' && !IBN.test(strip(words[i + 1]))) i += 1;
      continue;
    }
    if (IBN.test(bare)) names.push([]);
    else if (!(names[names.length - 1].length > 0 && NISBA.test(bare))) names[names.length - 1].push(words[i]);
  }
  if (names.length > 2 && KUNYA.test(strip(names[0][0] ?? '')) && names[1].length > 1 && !COMPOUND.test(strip(names[1][0]))) names.splice(1, 1);
  if (names.length === 1) return words.length ? [KUNYA.test(strip(words[0])) && words[1] ? `${words[0]} ${words[1]}` : words[0]] : [];
  return names.map((name) => name.join(' ')).filter(Boolean);
}

export const parentSex = (parent: {name:string;text:string}, nasab: string[]): { sex?: 'MALE'|'FEMALE' } => {
  if (nasab.length > 1 && strip(parent.name).split(/\s+/u)[0] === strip(nasab[1])) return { sex: 'MALE' };
  const said = strip(parent.text);
  const father = /(?:^|\s)و?(?:أبيه|أبوه|أبيها|أبوها)(?=[\s:،؛]|$)/u.test(said);
  const mother = /(?:^|\s)و?(?:أمه|أمها)(?=[\s:،؛]|$)/u.test(said);
  return father === mother ? {} : { sex: father ? 'MALE' : 'FEMALE' };
};

const bareNasab = (nasab: string[]) => nasab.map((name) => strip(name));

export function nasabFromChild<T extends {text:string}>(
  person: {fullName?:T;name:string;nasab:string[];children:{slug:string}[]},
  people: ReadonlyMap<string,{fullName?:T}>,
): {fullName:T;nasab:string[]} | Record<string,never> {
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

export const nominativeName = (text: string) => {
  const m = /^([^\s]+?)(?:ًا|اً)$/u.exec(text.trim());
  if (!m) return text;
  return strip(m[1]) === 'عمر' ? `${m[1]}و` : m[1];
};
