import { existsSync,readdirSync,readFileSync } from 'node:fs';
import { join } from 'node:path';
import surahs from '../../../shared/data/quran/surahs.json';
import { ayatIn } from '../../../src/lib/model/ayat';
import { normalizeWord } from '../../../shared/quran/normalize';
import { type ayahFinder,quotedAyat } from './listLeads';

export type Fact = {paragraph:number;relation:string;at:string[];value:string;place:string;when:string;all:string};
export type Paragraph = {number:number;pages:string[];text:string;ayat:string[]};
export type Section = {folder:string;book:string;pages:string;people:string[];paragraphs:Paragraph[];facts:Fact[];elsewhere:Fact[]};
type Info = {book:string;pages:string;text:string;facts:string;people:string[]};

const page = (place:string) => {
  const [volume,number] = place.split('/').map(Number);
  return volume!*10_000+number!;
};
export const pageRange = (range:string) => {
  const [first,last = first] = range.split('-') as [string,string?];
  if (!/^\d+\/\d+$/.test(first)||!/^\d+\/\d+$/.test(last!)) throw Error('Expected pages such as 1/36-1/90');
  return [page(first),page(last!)] as const;
};

export function readParagraphs(text:string):Omit<Paragraph,'ayat'>[] {
  let current = '';
  return text.split('\n').flatMap(line => {
    const heading = /^### (\d+\/\d+)/.exec(line);
    if (heading) { current = heading[1]!; return []; }
    const [,number,pages,words] = /^\[(\d+)\] (?:\((\d+\/\d+(?:-\d+\/\d+)?)\) )?(.*)$/u.exec(line)??[];
    if (!number) return [];
    const turns = [...words!.matchAll(/⟦(\d+\/\d+)⟧/gu)].map(([,place]) => place!);
    const own = pages?pages.split('-'):[current,...turns];
    current = own.at(-1)!;
    return [{number:Number(number),pages:own,text:words!}];
  });
}

const surahWords = surahs.map(surah => normalizeWord(surah.name));
const latin = (text:string) => text.replace(/[٠-٩]/gu,digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

type Find = ReturnType<typeof ayahFinder>;

export function ayatOf(subject:string,find:Find):string[] {
  const text = latin(subject).replace(/^\?/,'').replace(/ *- */gu,'-');
  if (/^[{﴿]/u.test(text)) return quotedAyat(text,find);
  const [,word,name,ayat] = /^(?:(سورة|آية) )?(\p{L}[\p{L}\p{M} ]*?)(?::? (\d+(?:-\d+)?))?$/u.exec(text)??[];
  if (name&&(ayat||word==='سورة')) {
    const surah = surahWords.indexOf(normalizeWord(name))+1;
    if (!surah) return [];
    return ayat ? ayatIn(`${surah}:${ayat}`)??[] : [`${surah}`];
  }
  if (!/^[\d:;,-]+$/.test(text)) return [];
  let surah = '';
  return text.split(/[;,]/).flatMap(part => {
    if (part.includes(':')) surah = part.split(':')[0]!;
    else if (surah) part = `${surah}:${part}`;
    return part.includes(':') ? ayatIn(part)??[] : [part];
  });
}

export function readFacts(text:string,find:Find):Fact[] {
  return text.split('\n').filter(line => line.startsWith('F | ')).map(line => {
    const [,paragraph,subject,relation,value,place,when] = line.split(' | ') as string[];
    return {paragraph:Number(paragraph),relation:relation!,value:value!,place:place!,when:when!,all:line,
      at:[...new Set([...ayatOf(subject!,find),...relation!.startsWith('REVEALED_ABOUT')?ayatOf(value!,find):[]])]};
  });
}

export function loadSections(root:string,book:string,range:string,find:Find):Section[] {
  const [first,last] = pageRange(range);
  return readdirSync(root,{withFileTypes:true}).flatMap(entry => {
    const folder = join(root,entry.name);
    if (!entry.isDirectory()||!existsSync(join(folder,'section.json'))) return [];
    const info = JSON.parse(readFileSync(join(folder,'section.json'),'utf8')) as Info;
    if (info.book!==book) return [];
    const paragraphs = readParagraphs(readFileSync(join(folder,info.text),'utf8'))
      .filter(({pages}) => pages.some(place => page(place)>=first&&page(place)<=last))
      .map(paragraph => ({...paragraph,ayat:quotedAyat(paragraph.text,find)}));
    if (!paragraphs.length) return [];
    const kept = new Set(paragraphs.map(({number}) => number));
    const facts = readFacts(readFileSync(join(folder,info.facts),'utf8'),find);
    return [{folder,book,pages:info.pages,people:info.people,paragraphs,
      facts:facts.filter(({paragraph}) => kept.has(paragraph)),elsewhere:facts.filter(({paragraph}) => !kept.has(paragraph))}];
  });
}
