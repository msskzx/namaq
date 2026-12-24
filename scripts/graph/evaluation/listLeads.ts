import surahs from '../../../shared/data/quran/surahs.json';
import { ayatIn } from '../../../src/lib/model/ayat';
import { nameWords } from '../resolution/identity';

export type LeadKind = 'class'|'except'|'place'|'event'|'about'|'named';
export type Lead = {list:string;at:string[];kind:LeadKind;value:string;record:string};
export type Report = {list:string;at:string[];text:string;record:string};
export type SurahNote = {list:string;surah:number;text:string;record:string};
export type Ayah = {sora:number;aya_no:number;aya_text_emlaey:string};
export type Names = {places:Iterable<string>;events:Iterable<string>;people:Iterable<string>;subjects?:string[]};

type Word = {shown:string;key:string;stop:boolean};

const shown = (text:string) => text.normalize('NFC').replace(/[^\p{L}\p{N} ]/gu,'').trim();
const words = (text:string):Word[] => text.split(/\s+/u).flatMap(raw => {
  const [key,...rest] = nameWords(raw);
  const stop = /[،,]$/u.test(raw);
  return key && !rest.length ? [{shown:shown(raw),key,stop}] : nameWords(raw).map(part => ({shown:part,key:part,stop}));
});

const EVENT_HEADS = new Set(['غزوه','معركه','يوم','عام','وقعه','زمن','سنه','غزاه']);
export const eventTokens = (name:string) => {
  const all = nameWords(name);
  return all.length>1 && EVENT_HEADS.has(all[0]!) ? all.slice(1) : all;
};

export function holds(hay:string[],name:string[]) {
  return !!name.length && hay.some((_,i) => name.every((word,j) => {
    const other = hay[i+j];
    return other===word || !j && (other===`و${word}`||other===`ب${word}`||other===`ف${word}`||other===`ل${word}`);
  }));
}

export const sameName = (a:string[],b:string[]) => holds(a,b)||holds(b,a);

const MOST = 8;
const quranWords = (text:string) => nameWords(text).join(' ').replace(/(^| )يا (?=\p{L})/gu,'$1يا').split(' ');

export function ayahFinder(ayat:Ayah[]) {
  const grams = new Map<string,Set<string>>();
  for (const {sora,aya_no,aya_text_emlaey} of ayat) {
    const text = quranWords(aya_text_emlaey);
    for (let i = 0; i<text.length; i++) for (let n = 2; n<=MOST && i+n<=text.length; n++) {
      const key = text.slice(i,i+n).join(' ');
      if (!grams.has(key)) grams.set(key,new Set());
      grams.get(key)!.add(`${sora}:${aya_no}`);
    }
  }
  return (quote:string,surah?:number) => {
    const text = quranWords(quote);
    const found = new Set<string>();
    for (let i = 0; i<text.length; i++) for (let n = 2; n<=MOST && i+n<=text.length; n++) {
      const places = [...grams.get(text.slice(i,i+n).join(' '))??[]].filter(at => !surah||at.startsWith(`${surah}:`));
      if (!places.length) break;
      if (places.length===1) { found.add(places[0]!); break; }
    }
    return [...found];
  };
}

const QUOTES = /[﴿{]([^﴾}]+)[﴾}]/gu;
export const quotedAyat = (text:string,find:ReturnType<typeof ayahFinder>,surah?:number) =>
  [...text.matchAll(QUOTES)].flatMap(([,quote]) => find(quote!,surah));

const REACH = 12;
const SENTENCE = /[.؛;:؟?!«»"()[\]\n-]+/u;
const CAME_DOWN = /^[وف]?(?:نزل(?:ت|ن|تا)?|انزل(?:ت|ها)?|تنزل)$/u;
const IN = new Set(['في','عند','بين']);
const FILLERS = new Set(['هذه','هذا','الايه','الايات','الايتان','الايتين','فيه','ذلك','الله','انها','عليه']);
const GROUP = new Set(['اليهود','النصاري','المشركين','المنافقين','الانصار','المهاجرين','قريش']);
const GROUP_HEAD = new Set(['اهل','بني','كفار','مشركي','نساء','اصحاب','منافقي']);

const JOINED = ['ابو','ام','عبد','امرؤ'];
type KnownNames = {single:Set<string>;part:Set<string>};

function nameAt(text:Word[],start:number,{single,part}:KnownNames) {
  const key = (i:number) => text[i]?.key ?? '';
  const joins = (i:number) => !!text[i] && !['بن','بنت'].includes(key(i)) && (!key(i).startsWith('و')||part.has(key(i)));
  const joined = (i:number) => JOINED.includes(key(i)) && joins(i+1);
  const first = key(start).startsWith('و') && !single.has(key(start)) ? key(start).slice(1) : key(start);
  let end = start;
  if (GROUP.has(first)) end = start+1;
  else if (GROUP_HEAD.has(first) && text[start+1]) return Math.min(text.length,start+(GROUP_HEAD.has(key(start+1))||key(start+1)==='عبد'?3:2));
  else if ([...JOINED,'بن'].includes(first) && joins(start+1)) end = start+2;
  else if (single.has(first)) end = start+1;
  else return;
  const goesOn = () => !text[end-1]?.stop;
  while (goesOn() && ['بن','بنت'].includes(key(end)) && text[end+1]) end += joined(end+1) ? 3 : 2;
  while (goesOn() && /^ال\p{L}+ي(?:ه)?$/u.test(key(end))) end++;
  return Math.min(end,text.length);
}

function peopleAfter(text:Word[],start:number,known:KnownNames) {
  const found:string[] = [];
  let i = start;
  while (FILLERS.has(text[i]?.key ?? '')||/^ب\p{L}{3}/u.test(text[i]?.key ?? '')) i++;
  if (text[i]?.key!=='في') return found;
  for (i++;;) {
    const end = nameAt(text,i,known);
    if (!end) return found;
    found.push(text.slice(i,end).map((word,j) => !j && word.shown.startsWith('و') && !known.single.has(word.key) ? word.shown.slice(1) : word.shown).join(' '));
    i = end;
    if (!text[i]?.key.startsWith('و')) return found;
  }
}

export function reportLeads({places,events,people,subjects = []}:Names) {
  const placeNames = [...new Set(places)].map(name => ({name,tokens:nameWords(name)}));
  const eventNames = [...new Set(events)].map(name => ({name,tokens:eventTokens(name)}));
  const names = [...people].map(nameWords);
  const known = {part:new Set(names.flat()),single:new Set(names.map(([word]) => word!).filter(word => word?.length>2 && ![...JOINED,'بنت','رسول'].includes(word)))};
  const subjectNames = subjects.map(name => ({name,tokens:nameWords(name)}));
  return ({list,at,text,record}:Report):Lead[] => {
    const plain = text.replace(QUOTES,' . ');
    const found = new Map<string,Lead>();
    const add = (kind:LeadKind,value:string) => found.set(`${kind} ${value}`,{list,at,kind,value,record});
    for (const sentence of plain.split(SENTENCE)) {
      const said = words(sentence);
      const start = said.findIndex(word => CAME_DOWN.test(word.key));
      if (start<0) continue;
      const rest = said.slice(start+1,start+1+REACH);
      const keys = rest.map(word => word.key);
      for (const {name,tokens} of placeNames) {
        if (keys.some((key,i) => (key===`ب${tokens[0]}`||key===tokens[0]&&IN.has(keys[i-1]??'')) && tokens.every((token,j) => !j||keys[i+j]===token))) add('place',name);
      }
      for (const {name,tokens} of eventNames) {
        if (keys.some((key,i) => (EVENT_HEADS.has(keys[i-1]??'')||tokens.length>1) && key.replace(/^ب/u,'')===tokens[0]!.replace(/^ب/u,'') && tokens.every((token,j) => !j||keys[i+j]===token))) add('event',name);
      }
      for (const [i,word] of said.entries()) {
        if (CAME_DOWN.test(word.key)) for (const person of peopleAfter(said,i+1,known)) add('about',person);
      }
    }
    const all = nameWords(plain);
    for (const {name,tokens} of subjectNames) {
      if (!holds(all,tokens)&&!holds(all,tokens.slice(0,1))) continue;
      if (![...found.values()].some(lead => lead.kind==='about'&&sameName(nameWords(lead.value),tokens))) add('named',name);
    }
    return [...found.values()];
  };
}

const CLASS = /(?:(?:الاول|الثاني|الثالث|القول) ?: ?انها|القائلون بان (?:ال)?سورة [^\n:]{0,40}?|سورة NAME(?: كلها)?) (مكية|مدنية)/gu;
const EXCEPTION = /(?:مكي|مدني|مكية|مدنية|بمكة|بالمدينة)(?: كلها)?[،,]? (?:الا|سوي|غير|ما عدا) |استثن\S* [^﴿]{0,40}(?=﴿)/u;
const plainLetters = (text:string) => text.replace(/[\p{M}ـ]/gu,'').replace(/[أإآٱ]/gu,'ا').replace(/ى/gu,'ي');

const classOf = (name:string) => new RegExp(CLASS.source.replace('NAME',plainLetters(name)),'gu');

export function surahLeads(find:ReturnType<typeof ayahFinder>) {
  return ({list,surah,text,record}:SurahNote):Lead[] => {
    const plain = plainLetters(text);
    const leads:Lead[] = [...new Set([...plain.matchAll(classOf(surahs[surah-1]!.name))].map(([,name]) => name==='مكية'?'makki':'madani'))]
      .map(value => ({list,at:[`${surah}`],kind:'class',value,record}));
    const seen = new Set<string>();
    for (const sentence of plain.split(/[\n.؛]/u)) {
      const outside = sentence.replace(QUOTES,quote => '﴿'.padEnd(quote.length,'﴿'));
      const from = outside.search(EXCEPTION);
      if (from<0) continue;
      const part = sentence.slice(from);
      const runs = [...part.matchAll(/\[(\d+)(?:\s*-\s*(\d+))?\]/gu)].flatMap(([,a,b = a]) =>
        ayatIn(a===b?`${surah}:${a}`:`${surah}:${a}-${b}`)??[]);
      const at = [...new Set(runs.length?runs:quotedAyat(part,find,surah))];
      if (!at.length||seen.has(at.join())) continue;
      seen.add(at.join());
      leads.push({list,at,kind:'except',value:'-',record});
    }
    return leads;
  };
}
