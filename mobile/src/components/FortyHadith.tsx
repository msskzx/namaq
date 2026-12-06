import { useState } from 'react';
import { View } from 'react-native';
import { COLLECTOR, DRAW_MODES, RECORD_BOOKS, type DrawMode, compilerOf, fromCompanion, recordName, recordedIn, type BookBox, type FortyEntry, type FortyGrade, type FortyRecord } from '@shared/hadith';
import { num } from '@shared/quran/arabicNumber';
import { compiledWords, gradeWords, recordWords } from '@shared/hadith/fortyText';
import { recordChain } from '@shared/hadith/reportText';
import Tabs from '@/ui/Tabs';
import Isnad from '@/components/Isnad';
import { ChainSaying } from '@/components/Sahih';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import Button from '@/ui/Button';
import Folded from '@/ui/Folded';
import Reference from '@/ui/Reference';
import { type Palette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import { FORTY, RAJAB, shamelaPage } from '@/lib/hadith';
import IbnRajab from '@/components/IbnRajab';
import HadithBooks, { recordRoute } from '@/components/HadithBooks';
import Card from '@/ui/Card';
import { useLinked } from '@/lib/linksOff';


const body = (palette: Palette) => ({ color: palette.ink, fontSize: 19, lineHeight: 36, textAlign: 'right' as const });
const pagesName = (pages: number[]) => (pages.length > 1 ? `ص ${num(pages[0])}–${num(pages[pages.length - 1])}` : `ص ${num(pages[0])}`);

function Cite({ book, place, url, palette }: { book: keyof typeof FORTY.books; place: string; url: string; palette: Palette }) {
  const { title, edition } = FORTY.books[book];
  return <Reference sources={[{ line: title, quotes: [{ text: '', cite: place, url }], places: [place], editions: [edition] }]} palette={palette} />;
}

function Record({ record, mode, palette }: { record: FortyRecord; mode: DrawMode; palette: Palette }) {
  const { chain, saying } = recordWords(record);
  const said = mode === 'drawing' ? recordChain(record) : undefined;
  return (
    <View style={{ gap: 10 }}>
      {said && record.isnad ? <><Isnad isnad={record.isnad} palette={palette} /><ChainSaying said={said} words={saying} palette={palette} /></> : <Text style={body(palette)}>{chain ? <Preserved passage={chain} quran={palette.quote} style={{ color: palette.muted }} selectable={false} /> : null}<Preserved passage={saying} quran={palette.quote} selectable={false} /></Text>}
      <Cite book={record.book} place={`${recordName(record, num, FORTY.books)}، ج ${num(record.volume)}، ${pagesName(record.pages)}`}
        url={shamelaPage(record.book, record.shamela)} palette={palette} />
    </View>
  );
}

function BookRecords({ title, records, mode, head, palette }: { title: string; records: FortyRecord[]; mode: DrawMode; head: React.ReactNode; palette: Palette }) {
  const [first, ...rest] = [...records].sort((a, b) => a.number - b.number);
  return (
    <SharedCard palette={palette} gap={10} shareHead={head} shareLabel={`شارك ما ${title}`}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
      <Record record={first} mode={mode} palette={palette} />
      {rest.length > 0 && (
        <Folded credit={first.book === 'muslim' ? `طرق أخرى عند مسلم (${num(rest.length)})` : `مواضع أخرى في ${FORTY.books[first.book].title} (${num(rest.length)})`} palette={palette}>
          {rest.map((record, i) => (
            <View key={`${record.number}-${i}`} style={{ gap: 6, marginTop: 6 }}>
              <Record record={record} mode={mode} palette={palette} />
            </View>
          ))}
        </Folded>
      )}
    </SharedCard>
  );
}

const gradePlace = (grade: FortyGrade) => {
  const book = FORTY.books[grade.book];
  if (grade.book === 'nawawi') return `${book.title}، ${pagesName(grade.pages)}`;
  if (grade.book === 'ibnrajab') return `${book.title}، ${num(grade.volume)}/ ${num(grade.pages[0])}${grade.pages.length > 1 ? `–${num(grade.pages[grade.pages.length - 1])}` : ''}`;
  return `${recordName({ book: grade.book, number: grade.number! }, num, FORTY.books)}، ج ${num(grade.volume)}، ${pagesName(grade.pages)}`;
};

const GRADE_LINES = 5;
const LONG_GRADE = 300;

function Grade({ grade, palette }: { grade: FortyGrade; palette: Palette }) {
  const [open, setOpen] = useState(false);
  const long = grade.quote.length > LONG_GRADE;
  return (
    <View style={{ gap: 4, borderStartWidth: 2, borderColor: palette.rule, paddingStart: 10 }}>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{grade.by}</Text>
      <Preserved passage={gradeWords(grade)} quran={palette.quote} lines={long && !open ? GRADE_LINES : undefined} style={body(palette)} />
      {long && <View style={{ flexDirection: 'row' }}><Button variant="plain" label={open ? 'أقل' : 'المزيد'} onPress={() => setOpen(was => !was)} accessibilityLabel={open ? 'اطو الكلام' : `اقرأ كلام ${grade.by} كاملًا`} /></View>}
      <Cite book={grade.book} place={gradePlace(grade)} url={shamelaPage(grade.book, grade.shamela)} palette={palette} />
    </View>
  );
}

function Grades({ grades, head, palette }: { grades: FortyGrade[]; head: React.ReactNode; palette: Palette }) {
  return (
    <SharedCard palette={palette} gap={14} shareHead={head} shareLabel="شارك ما قاله العلماء في درجته">
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>ما قاله العلماء في درجته</Text>
      {grades.map((grade, i) => <Grade key={`${grade.by}-${i}`} grade={grade} palette={palette} />)}
    </SharedCard>
  );
}

function Compiled({ entry, head, palette }: { entry: FortyEntry; head: React.ReactNode; palette: Palette }) {
  const { book: key } = compilerOf(entry);
  const where = entry.volume ? `${num(entry.volume)}/ ${num(entry.pages[0])}` : pagesName(entry.pages);
  return (
    <SharedCard palette={palette} gap={8} shareHead={head} shareLabel={`شارك ${entry.heading}`}>
      <Preserved passage={compiledWords(entry)} quran={palette.quote} style={body(palette)} />
      <Cite book={key} place={`${FORTY.books[key].title}، ${where}`} url={shamelaPage(key, entry.shamela)} palette={palette} />
    </SharedCard>
  );
}

export function FortyHadith({ entry, palette, jibril }: { entry: FortyEntry; palette: Palette; jibril?: React.ReactNode }) {
  const linked = useLinked();
  const [mode, setMode] = useState<DrawMode>('drawing');
  const books = RECORD_BOOKS.filter(book => entry.named.includes(COLLECTOR[book])).map(book => ({ book, records: entry.records.filter(record => record.book === book) })).filter(({ records }) => records.length > 0);
  const chapter = RAJAB.find(item => item.n === entry.n);
  const drawn = books.some(({ records }) => records.some(record => recordChain(record)));
  const head = <ShareHead title={entry.heading} sub={fromCompanion(entry.companion)} palette={palette} />;
  return <>
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 26, textAlign: 'right' }}>{entry.heading}</Text>
    <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right', marginTop: -8 }}>{fromCompanion(entry.companion)}</Text>
    <Compiled entry={entry} head={head} palette={palette} />
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>من أخرجه</Text>
    <Card palette={palette} pad={[4, 14]}>
      <HadithBooks boxes={recordedIn(entry)} {...(linked ? { onOpen: (box: BookBox) => { const to = recordRoute(box); if (to) goTo(to); } } : {})} palette={palette} />
    </Card>
    {jibril}
    {drawn && <Tabs label="طريقة العرض" options={DRAW_MODES} value={mode} onChange={setMode} palette={palette} />}
    {entry.grades && <Grades grades={entry.grades} head={head} palette={palette} />}
    {books.map(({ book, records }) => <BookRecords key={book} title={`في ${FORTY.books[book].title}`} records={records} mode={mode} head={head} palette={palette} />)}
    {chapter && (
      <>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>من شرح ابن رجب</Text>
        <SharedCard palette={palette} gap={8} shareHead={head} shareLabel="شارك شرح ابن رجب"><IbnRajab chapter={chapter} palette={palette} /></SharedCard>
      </>
    )}
  </>;
}
