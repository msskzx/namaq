import { eventTokens,holds,type Lead,type LeadKind,sameName } from './listLeads';
import { nameWords } from '../resolution/identity';
import type { Fact,Section } from './listSection';

export const ANSWERS = ['missed','have','list-wrong','outside','misread'] as const;
export type Difference = {list:string;at:string;kind:LeadKind;value:string;records:string[];ours:string[];paragraphs:number[];seen:boolean};
export type Answer = {key:string;answer:string;paragraph:string;note:string};

export const spanOf = (at:string[]) => {
  const places = [...new Set(at)].map(place => place.split(':').map(Number) as [number,number?]).sort((a,b) => a[0]-b[0]||(a[1]??0)-(b[1]??0));
  const runs:[number,number?,number?][] = [];
  for (const [surah,ayah] of places) {
    const last = runs.at(-1);
    if (last&&ayah!==undefined&&last[0]===surah&&last[2]===ayah-1) last[2] = ayah;
    else runs.push([surah,ayah,ayah]);
  }
  return runs.map(([surah,from,to]) => from===undefined?`${surah}`:`${surah}:${from}${to===from?'':`-${to}`}`).join(',');
};

export const keyOf = ({list,at,kind,value}:Pick<Difference,'list'|'at'|'kind'|'value'>) => [list,at,kind,value].join(' | ');

const CLASS_PLACE:Record<string,string> = {makki:'مكة',madani:'المدينة'};
const PLACE_RELATION = /^(?:REVEALED_AT|NEW: revealed at)$/;
const TIES_PERSON = /^(?:REVEALED_ABOUT$|NEW: quoted of)/;
const said = (value:string) => value==='-'?[]:[value];

function oursFor(kind:LeadKind,fact:Fact) {
  if (kind==='class') return fact.relation==='CLASS'?said(fact.value):[];
  if (kind==='place') return PLACE_RELATION.test(fact.relation)?said(fact.value):said(fact.place);
  if (kind==='event') return /^REVEALED_(?:DURING|WHEN|AT|ABOUT_EVENT)$/.test(fact.relation)?[...said(fact.value),...said(fact.when)]:said(fact.when);
  if (kind==='except') return /^(?:EXCEPT|CLASS|REVEALED_AT|REVEALED_WHEN|REVEALED_DURING)$/.test(fact.relation)?said(fact.relation):[];
  return TIES_PERSON.test(fact.relation)?[/[\d٠-٩{﴿]/u.test(fact.value)?fact.subject:fact.value]:[];
}

function same(kind:LeadKind,value:string,fact:Fact) {
  if (kind==='class') return fact.relation==='CLASS'&&fact.value.startsWith(value)
    ||PLACE_RELATION.test(fact.relation)&&fact.value.startsWith(CLASS_PLACE[value]!);
  if (kind==='except') return oursFor(kind,fact).length>0;
  if (kind==='named') return holds(nameWords(fact.all),nameWords(value).slice(0,1));
  if (kind==='about'&&TIES_PERSON.test(fact.relation)&&holds(nameWords(fact.all),nameWords(value))) return true;
  const tokens = kind==='event'?eventTokens(value):nameWords(value);
  return oursFor(kind,fact).some(ours => sameName(nameWords(ours),tokens));
}

const ofSurah = (at:string) => at.split(':')[0]!;

function gather(leads:Lead[]) {
  const wide = new Map<string,Lead>();
  for (const lead of leads) {
    const key = [lead.list,lead.kind,lead.value,lead.record,lead.kind==='except'?lead.at.join():''].join('|');
    const known = wide.get(key);
    wide.set(key,known?{...known,at:[...known.at,...lead.at]}:lead);
  }
  return [...wide.values()];
}

const COMPARED = /^(?:CLASS|EXCEPT|REVEALED_\w+|NEW: revealed at)$/;
const PERSON = ['about','named'];
const sameThing = (a:Difference,b:Difference) => PERSON.includes(a.kind)&&PERSON.includes(b.kind)&&sameName(nameWords(a.value),nameWords(b.value))
  ||a.kind===b.kind&&(a.value===b.value||a.kind==='event'&&eventTokens(a.value).join()===eventTokens(b.value).join());

export function compareLists(section:Section,leads:Lead[]) {
  const differences:Difference[] = [];
  const confirmed = new Set<Fact>();
  let agreed = 0;
  let untouched = 0;
  for (const lead of gather(leads)) {
    const facts = section.facts.filter(fact => fact.at.some(at => lead.at.includes(at)));
    const quoted = section.paragraphs.filter(({ayat}) => ayat.some(at => lead.at.includes(at)));
    const aboutUs = (lead.kind==='about'||lead.kind==='named') && section.people.some(name => sameName(nameWords(name),nameWords(lead.value)));
    const ofWhole = (fact:Fact) => fact.at.some(at => lead.at.some(place => ofSurah(place)===at));
    const whole = section.facts.filter(ofWhole);
    const surahClass = lead.kind==='except' && whole.some(({relation}) => relation==='CLASS');
    if (!facts.length&&!quoted.length&&!aboutUs&&!surahClass) { untouched++; continue; }
    const agreeing = [...facts,...lead.kind==='except'?[]:whole].filter(fact => same(lead.kind,lead.value,fact));
    for (const fact of agreeing) confirmed.add(fact);
    const onOtherPages = section.elsewhere.some(fact => (fact.at.some(at => lead.at.includes(at))||lead.kind!=='except'&&ofWhole(fact)) && same(lead.kind,lead.value,fact));
    if (agreeing.length||onOtherPages) { agreed++; continue; }
    const paragraphs = [...new Set([...facts.map(({paragraph}) => paragraph),...quoted.map(({number}) => number)])].sort((a,b) => a-b);
    const tokens = lead.kind==='event'?eventTokens(lead.value):nameWords(lead.value);
    const text = section.paragraphs.filter(({number}) => paragraphs.includes(number));
    const found:Difference = {list:lead.list,at:spanOf(lead.at),kind:lead.kind,value:lead.value,records:[lead.record],paragraphs,
      ours:[...new Set(facts.flatMap(fact => oursFor(lead.kind,fact)))],
      seen:lead.kind==='class'||lead.kind==='except'&&text.length>0||text.some(paragraph => holds(nameWords(paragraph.text),tokens))};
    const known = differences.find(other => other.list===found.list&&other.at===found.at&&sameThing(other,found));
    if (!known) { differences.push(found); continue; }
    known.records = [...new Set([...known.records,lead.record])];
    known.seen ||= found.seen;
    if (known.kind==='named') known.kind = found.kind;
    if (found.value.length>known.value.length) known.value = found.value;
  }
  const comparable = section.facts.filter(({relation,at}) => at.length&&COMPARED.test(relation)).length;
  return {differences,agreed,untouched,confirmed:[...confirmed].filter(({relation}) => COMPARED.test(relation)),comparable};
}

export function readAnswers(text:string) {
  const lines = text.split('\n').map(line => line.split(' | '));
  return {
    versions:new Map(lines.filter(([type]) => type==='V').map(([,list,version]) => [list!,version!])),
    answers:lines.filter(([type]) => type==='A').map(([,list,at,kind,value,answer,paragraph,...note]):Answer =>
      ({key:[list,at,kind,value].join(' | '),answer:answer!,paragraph:paragraph!,note:note.join(' | ')})),
  };
}

export function unanswered(differences:Difference[],answers:Answer[]) {
  const known = new Map(answers.map(({key,answer}) => [key,answer]));
  return differences.filter(difference => (known.get(keyOf(difference))??'open')==='open');
}

export const answerLine = (difference:Difference) => ['A',keyOf(difference),'open','-','-'].join(' | ');
