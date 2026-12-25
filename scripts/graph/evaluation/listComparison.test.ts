import { existsSync,readdirSync,readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe,expect,it } from 'vitest';
import { ANSWERS,answerLine,compareLists,readAnswers,unanswered } from './listComparison';
import { type Ayah,ayahFinder,reportLeads,surahLeads } from './listLeads';
import { ayatOf,loadSections,readFacts,readParagraphs } from './listSection';

const find = ayahFinder(JSON.parse(readFileSync('data/quran/hafsData_v18.json','utf8')) as Ayah[]);
const paragraphs = readParagraphs('[1] (1/10) نزلت ﴿تبت يدا أبي لهب﴾ في أبي لهب\n[2] (1/10-1/11) ﴿إنا أعطيناك الكوثر﴾ نزلت في العاص بن وائل بمكة')
  .map(paragraph => ({...paragraph,ayat:[...paragraph.text.matchAll(/﴿([^﴾]+)﴾/gu)].flatMap(([,quote]) => find(quote!))}));
const section = {folder:'',book:'',pages:'',people:[],paragraphs,
  facts:readFacts('F | 1 | 111:1 | REVEALED_ABOUT | أبو لهب | - | - | المؤلف | - | - | في أبي لهب | both',find),
  unread:[],elsewhere:readFacts('F | 9 | سورة الكوثر: ١ | REVEALED_ABOUT | عقبة بن أبي معيط | - | - | المؤلف | - | - | في عقبة | both',find)};
const leadsOf = reportLeads({places:['مكة','المدينة'],events:['غزوة بدر'],people:['العاص بن وائل','أبو لهب','عقبة بن أبي معيط']});
const report = (at:string,text:string) => leadsOf({list:'quranpedia',at:[at],text,record:at});

describe('comparing a reading with a list',() => {
  it('reports what the readers missed, passes what they have on any page of the reading, and leaves out ayat the section never mentions',() => {
    const {differences,agreed,untouched} = compareLists(section,[
      ...report('111:1','نزلت في أبي لهب حين قال ما قال'),
      ...report('108:1','نزلت هذه الآية بمكة في العاص بن وائل السهمي، وعقبة بن أبي معيط، وذلك أنهم قالوا قولا'),
      ...report('8:1','نزلت بالمدينة في غزوة بدر'),
    ]);
    expect(agreed).toBe(2);
    expect(untouched).toBe(2);
    expect(differences.map(({at,kind,value,seen}) => [at,kind,value,seen])).toEqual([
      ['108:1','place','مكة',true],
      ['108:1','about','العاص بن وائل السهمي',false],
    ]);
    expect(unanswered(differences,readAnswers([answerLine(differences[0]!).replace('open','missed'),answerLine(differences[1]!)].join('\n')).answers))
      .toEqual(differences.slice(1));
  });

  it('reads the ayat a surah note leaves out, and not an ayah it only argues from',() => {
    const leads = surahLeads(find)({list:'tafsir-center',surah:22,record:'22',
      text:'1 - أنها مكية إلا قوله تعالى: {هَذَانِ خَصْمَانِ اخْتَصَمُوا فِي رَبِّهِمْ} [19 - 21]\nقال: {أُذِنَ لِلَّذِينَ يُقَاتَلُونَ} لا يدل إلا على أنها مدنية'});
    expect(leads.filter(({kind}) => kind==='except').map(({at}) => at)).toEqual([['22:19','22:20','22:21']]);
  });
});

it('finds the ayah in every way the readers write one, and takes no person’s name for a surah',() => {
  for (const subject of ['5:33','المائدة 33','المائدة: ٣٣','آية المائدة ٣٣','{إِنَّمَا جَزَاءُ الَّذِينَ يُحَارِبُونَ اللَّهَ وَرَسُولَهُ}'])
    expect(ayatOf(subject,find),subject).toEqual(['5:33']);
  expect(ayatOf('سورة محمد',find)).toEqual(['47']);
  expect(ayatOf('محمد',find,true)).toEqual(['47']);
  expect(ayatOf('محمد',find)).toEqual([]);
});

it('keeps a fact that rests on several sentences, at the first of them',() => {
  expect(readFacts('F | 169-170 | 2:89 | REVEALED_ABOUT | يهود | - | -',find)).toMatchObject([{paragraph:169,at:['2:89']}]);
});

const ROOT = 'docs/data-pass';
const compared = readdirSync(ROOT).filter(folder => existsSync(join(ROOT,folder,'list-answers.txt')));

it('every saved difference is answered, points into its section and holds a name, not a list’s words',() => {
  expect(compared.length).toBeGreaterThan(0);
  for (const folder of compared) {
    const {book,pages} = JSON.parse(readFileSync(join(ROOT,folder,'section.json'),'utf8')) as {book:string;pages:string};
    const numbers = new Set(loadSections(ROOT,book,pages,find).flatMap(({paragraphs}) => paragraphs.map(({number}) => `${number}`)));
    const {versions,answers} = readAnswers(readFileSync(join(ROOT,folder,'list-answers.txt'),'utf8'));
    for (const {key,answer,paragraph} of answers) {
      const [list,,,value] = key.split(' | ');
      expect(ANSWERS,key).toContain(answer);
      expect(versions.has(list!),key).toBe(true);
      expect(paragraph==='-'||paragraph.split(' ').every(number => numbers.has(number)),key).toBe(true);
      expect(value!.split(' ').length,key).toBeLessThanOrEqual(12);
    }
  }
});
