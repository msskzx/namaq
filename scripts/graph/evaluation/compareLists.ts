import { createHash } from 'node:crypto';
import { existsSync,readdirSync,readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { parseArgs } from 'node:util';
import { gunzipSync } from 'node:zlib';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { ANSWERS,answerLine,compareLists,type Difference,keyOf,readAnswers,unanswered } from './listComparison';
import { type Ayah,ayahFinder,type Lead,reportLeads,surahLeads } from './listLeads';
import { loadSections } from './listSection';

const ROOT = 'docs/data-pass';
const text = {type:'string'} as const;
const digest = (bytes:Buffer) => createHash('sha256').update(bytes).digest('hex').slice(0,16);

type Saying = {id:number;type:string;text:string};
type Quranpedia = {license:{version:string};data:{surah:number;ayah:number;sayings:Saying[]}[]};

const withoutNotes = (html:string) => html.replace(/<sup[^]*?<\/sup>|<footer[^]*?<\/footer>/gu,'').replace(/<[^>]+>/gu,' ');
const withoutFootnotes = (note:string) => note.replace(/¬[^¥]*¥/gu,'');

function* listed(file:{'tafsir-center'?:string;quranpedia?:string}) {
  if (file['tafsir-center']) {
    const list = 'tafsir-center';
    const db = new DatabaseSync(file[list]!,{readOnly:true});
    yield {list,version:digest(readFileSync(file[list]!)),
      notes:db.prepare('select surahNo surah, surahNujoolInfo text from surah_content').all().map(row =>
        ({list,surah:Number(row.surah),text:withoutFootnotes(String(row.text)),record:`surah_content ${row.surah}`})),
      reports:db.prepare('select surahNo surah, ayahNo ayah, nozoolInfo text from ayah_content_nozool').all().map(row =>
        ({list,at:[`${row.surah}:${row.ayah}`],text:withoutFootnotes(String(row.text)),record:`ayah_content_nozool ${row.surah}:${row.ayah}`}))};
    db.close();
  }
  if (file.quranpedia) {
    const list = 'quranpedia';
    const {license,data} = JSON.parse(gunzipSync(readFileSync(file.quranpedia)).toString('utf8')) as Quranpedia;
    yield {list,version:license.version,notes:[],reports:data.flatMap(({surah,ayah,sayings}) => sayings
      .filter(({type}) => type.includes('نزول'))
      .map(({id,text:html}) => ({list,at:[`${surah}:${ayah}`],text:withoutNotes(html),record:`${id}`})))};
  }
}

const show = ({list,at,kind,value,records,ours,paragraphs,seen}:Difference) =>
  `${ours.length?'differs':'missing'} | ${list} | ${at} | ${kind} | ${value} | ours: ${ours.join('؛ ')||'-'} | paragraphs: ${paragraphs.join(' ')||'-'} | ${seen?'named there':'not named there'} | list records: ${records.slice(0,6).join(', ')}${records.length>6?` and ${records.length-6} more`:''}`;

async function main() {
  const {values:options} = parseArgs({options:{book:text,pages:text,'tafsir-center':text,quranpedia:text,save:{type:'boolean'},all:{type:'boolean'}}});
  if (!options.book||!options.pages||!options['tafsir-center']&&!options.quranpedia)
    throw Error('Expected --book, --pages and the path of at least one list (--tafsir-center, --quranpedia)');
  const find = ayahFinder(JSON.parse(readFileSync('data/quran/hafsData_v18.json','utf8')) as Ayah[]);
  const sections = loadSections(ROOT,options.book,options.pages,find);
  if (!sections.length) throw Error(`No saved reading of ${options.book} covers ${options.pages}`);
  const {places = [],battles,events} = await loadCatalog();
  const people = readdirSync('data/entities/people').filter(file => file.endsWith('.json'))
    .map(file => (JSON.parse(readFileSync(join('data/entities/people',file),'utf8')) as {name:string}).name);
  const lists = [...listed(options)];
  for (const section of sections) {
    const spoken = (pick:(fact:typeof section.facts[number]) => string[]) => section.facts.flatMap(pick).filter(value => value!=='-'&&value.length<40);
    const leadsOf = reportLeads({
      places:[...places.map(({name}) => name),...spoken(({relation,value,place}) => relation==='REVEALED_AT'?[value,place]:[place])],
      events:[...battles.map(({name}) => name),...events.filter(({slug}) => slug==='hajjat-al-wada').map(({name}) => name),
        ...spoken(({relation,value}) => relation==='REVEALED_DURING'?[value]:[])],
      people,subjects:section.people});
    const leads:Lead[] = lists.flatMap(({notes,reports}) => [...notes.flatMap(surahLeads(find)),...reports.flatMap(leadsOf)]);
    const {differences,agreed,untouched,confirmed,comparable} = compareLists(section,leads);
    const path = join(section.folder,'list-answers.txt');
    const saved = readAnswers(existsSync(path)?readFileSync(path,'utf8'):'');
    const open = unanswered(differences,saved.answers);
    console.log(`# ${section.folder}, ${section.book} ${options.pages}`);
    for (const {list,version} of lists) {
      const before = saved.versions.get(list);
      console.log(`${list} ${version}${before&&before!==version?`, the saved answers came from ${before}`:''}`);
    }
    for (const difference of (options.all?differences:open).sort((a,b) => Number(b.seen)-Number(a.seen))) console.log(show(difference));
    console.log(`${agreed} entries agree with a fact, ${untouched} are on ayat the section does not mention, ${differences.length} differences, ${open.length} without an answer`);
    if (section.unread.length) console.log(`${section.unread.length} facts on revelation name no ayah the command can read:\n${section.unread.join('\n')}`);
    console.log(`${confirmed.length} of the ${comparable} facts on revelation are also in a list`);
    console.log(ANSWERS.map(name => `${name} ${saved.answers.filter(({answer}) => answer===name).length}`).join(', '));
    if (options.save) {
      const versions = new Map([...saved.versions,...lists.map(({list,version}) => [list,version] as const)]);
      const old = existsSync(path)?readFileSync(path,'utf8').split('\n').filter(line => line.startsWith('A | ')):[];
      const known = new Set(saved.answers.map(({key}) => key));
      const added = differences.filter(difference => !known.has(keyOf(difference))).map(answerLine);
      writeFileSync(path,[...[...versions].map(([list,version]) => `V | ${list} | ${version}`),...old,...added].join('\n')+'\n');
    }
  }
}

void main();
