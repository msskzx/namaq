import { useState } from 'react';
import { View } from 'react-native';
import { bookRecords, COLLECTOR, compilerOf, fromCompanion, recordName, recordedIn, type BookBox, type FortyEntry, type FortyGrade, type FortyRecord } from '@shared/hadith';
import { num } from '@shared/quran/arabicNumber';
import { compiledWords, gradeWords, recordWords } from '@shared/hadith/fortyText';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import Button from '@/ui/Button';
import Folded from '@/ui/Folded';
import Reference from '@/ui/Reference';
import Tabs from '@/ui/Tabs';
import { type Palette } from '@/lib/theme';
import { fortyCollection, useRajabChapter, shamelaPage } from '@/lib/hadith';
import IbnRajab from '@/components/IbnRajab';
import HadithBooks, { bookPlace, openRecord } from '@/components/HadithBooks';
import Parted from '@/ui/Parted';
import Card from '@/ui/Card';
import { RAJAB_ADDED } from '@/components/FortyCard';
import { useLinked } from '@/lib/linksOff';
import { CopyWords } from '@/ui/copySlot';
import OpenPart from '@/ui/OpenPart';
import OpenButton from '@/ui/OpenButton';
import { isSahihSlug } from '@/lib/sahih';
import { openSahih } from '@/lib/ways';


const body = (palette: Palette) => ({ color: palette.ink, fontSize: 19, lineHeight: 36, textAlign: 'right' as const });
const sectionHead = (palette: Palette) => ({ color: palette.ink, fontSize: 18, textAlign: 'right' as const });
const pagesName = (pages: number[]) => (pages.length > 1 ? `ص ${num(pages[0])}–${num(pages[pages.length - 1])}` : `ص ${num(pages[0])}`);

function Cite({ book, place, url, palette }: { book: keyof ReturnType<typeof fortyCollection>['books']; place: string; url: string; palette: Palette }) {
  const { title, edition } = fortyCollection().books[book];
  return <Reference sources={[{ line: title, quotes: [{ text: '', cite: place, url }], places: [place], editions: [edition] }]} palette={palette} />;
}

export function RecordText({ record, palette, size = body(palette) }: { record: FortyRecord; palette: Palette; size?: ReturnType<typeof body> }) {
  const { chain, saying } = recordWords(record);
  return <Text style={size}>{chain ? <Preserved passage={chain} quran={palette.quote} style={{ color: palette.muted }} selectable={false} /> : null}<Preserved passage={saying} quran={palette.quote} selectable={false} /></Text>;
}

function Record({ record, palette, open }: { record: FortyRecord; palette: Palette; open?: { onPress: () => void; hint: string } }) {
  const words = <RecordText record={record} palette={palette} />;
  return (
    <View style={{ gap: 10 }}>
      {open ? <OpenPart {...open}>{words}</OpenPart> : words}
      <Cite book={record.book} place={`${recordName(record, num, fortyCollection().books)}، ج ${num(record.volume)}، ${pagesName(record.pages)}`}
        url={shamelaPage(record.book, record.shamela)} palette={palette} />
    </View>
  );
}

type Wording = { head: React.ReactNode; over: React.ReactNode; palette: Palette };

function BookWording({ records, boxes, head, over, palette }: Wording & { records: FortyRecord[]; boxes: BookBox[] }) {
  const linked = useLinked();
  const [first, ...rest] = records;
  const { book, number } = first;
  const { title } = fortyCollection().books[book];
  const shareLabel = `شارك ما في ${title}`;
  if (isSahihSlug(book)) {
    const name = recordName({ book, number }, num, fortyCollection().books);
    const open = () => openSahih(book, number);
    const others = boxes.slice(1);
    return (
      <SharedCard palette={palette} gap={10} shareHead={head} shareLabel={shareLabel} saves={{ kind: book, item: String(number), text: name }} over={over}
        foot={others.length > 0 && <HadithBooks boxes={others} {...(linked ? { onOpen: openRecord } : {})} palette={palette} />}
        lead={linked ? <OpenButton label={`افتح ${name}`} onPress={open} /> : undefined}>
        <Record record={first} palette={palette} open={linked ? { onPress: open, hint: `يفتح ${name}` } : undefined} />
      </SharedCard>
    );
  }
  return (
    <SharedCard uncapped="home" palette={palette} gap={10} shareHead={head} shareLabel={shareLabel} over={over}>
      <Record record={first} palette={palette} />
      {rest.length > 0 && (
        <Folded credit={`مواضع أخرى في ${title} (${num(rest.length)})`} palette={palette}>
          {rest.map((record, i) => (
            <View key={`${record.number}-${i}`} style={{ gap: 6, marginTop: 6 }}>
              <Record record={record} palette={palette} />
            </View>
          ))}
        </Folded>
      )}
    </SharedCard>
  );
}

const COMPILED = 'compiled';
const NUMBERED_TABS = 3;

function Wordings({ entry, head, parted, palette }: { parted: boolean; entry: FortyEntry; head: React.ReactNode; palette: Palette }) {
  const [picked, setPicked] = useState<string>(COMPILED);
  const boxes = recordedIn(entry);
  const books = bookRecords(entry).map(({ book, records }) => ({ book, records, boxes: boxes.filter(box => box.name === COLLECTOR[book]) }));
  const shown = books.find(({ book }) => book === picked);
  const elsewhere = boxes.filter(box => !books.some(({ book }) => COLLECTOR[book] === box.name));
  const numbered = books.length < NUMBERED_TABS;
  const options = [{ key: COMPILED, label: compilerOf(entry).name }, ...books.map(({ book, boxes: [box] }) => ({ key: book, label: numbered ? bookPlace(box) : box.name }))];
  const over = books.length > 0 && <Tabs fill label="نص الحديث في كل كتاب" options={options} value={picked} onChange={setPicked} palette={palette} />;
  return (
    <>
      {shown ? <BookWording key={picked} records={shown.records} boxes={shown.boxes} head={head} over={over} palette={palette} /> : <Compiled entry={entry} head={head} over={over} palette={palette} />}
      {elsewhere.length > 0 && (
        <Parted line={parted} gap={14}>
          <Text accessibilityRole="header" style={sectionHead(palette)}>من أخرجه</Text>
          <Card palette={palette} pad={[4, 14]}><HadithBooks boxes={elsewhere} palette={palette} /></Card>
        </Parted>
      )}
    </>
  );
}

const gradePlace = (grade: FortyGrade) => {
  const book = fortyCollection().books[grade.book];
  if (grade.book === 'nawawi') return `${book.title}، ${pagesName(grade.pages)}`;
  if (grade.book === 'ibnrajab') return `${book.title}، ${num(grade.volume)}/ ${num(grade.pages[0])}${grade.pages.length > 1 ? `–${num(grade.pages[grade.pages.length - 1])}` : ''}`;
  return `${recordName({ book: grade.book, number: grade.number! }, num, fortyCollection().books)}، ج ${num(grade.volume)}، ${pagesName(grade.pages)}`;
};

const GRADE_LINES = 5;
const LONG_GRADE = 300;

function Grade({ grade, palette }: { grade: FortyGrade; palette: Palette }) {
  const [open, setOpen] = useState(false);
  const long = grade.quote.length > LONG_GRADE;
  return (
    <View style={{ gap: 4, borderStartWidth: 2, borderColor: palette.rule, paddingStart: 10 }}>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{grade.by}</Text>
      <CopyWords>{`${grade.by}:`}</CopyWords>
      <Preserved passage={gradeWords(grade)} quran={palette.quote} lines={long && !open ? GRADE_LINES : undefined} style={body(palette)} />
      {long && <View style={{ flexDirection: 'row' }}><Button variant="plain" label={open ? 'أقل' : 'المزيد'} onPress={() => setOpen(was => !was)} accessibilityLabel={open ? 'اطو الكلام' : `اقرأ كلام ${grade.by} كاملًا`} /></View>}
      <Cite book={grade.book} place={gradePlace(grade)} url={shamelaPage(grade.book, grade.shamela)} palette={palette} />
    </View>
  );
}

function Grades({ grades, head, palette }: { grades: FortyGrade[]; head: React.ReactNode; palette: Palette }) {
  return (
    <>
      <Text accessibilityRole="header" style={sectionHead(palette)}>ما قاله العلماء في درجته</Text>
      <SharedCard uncapped="home" palette={palette} gap={14} shareHead={head} shareLabel="شارك ما قاله العلماء في درجته">
        {grades.map((grade, i) => <Grade key={`${grade.by}-${i}`} grade={grade} palette={palette} />)}
      </SharedCard>
    </>
  );
}

function Compiled({ entry, head, over, palette }: Wording & { entry: FortyEntry }) {
  const { book: key } = compilerOf(entry);
  const where = entry.volume ? `${num(entry.volume)}/ ${num(entry.pages[0])}` : pagesName(entry.pages);
  return (
    <SharedCard uncapped="home" palette={palette} gap={8} over={over} shareHead={head} shareLabel={`شارك ${entry.heading}`} saves={{ kind: 'hadith', item: String(entry.n), text: entry.heading }}>
      <Preserved passage={compiledWords(entry)} quran={palette.quote} style={body(palette)} />
      <Cite book={key} place={`${fortyCollection().books[key].title}، ${where}`} url={shamelaPage(key, entry.shamela)} palette={palette} />
    </SharedCard>
  );
}

export function FortyHadith({ entry, palette, jibril, headed = false }: { headed?: boolean; entry: FortyEntry; palette: Palette; jibril?: React.ReactNode }) {
  const chapter = useRajabChapter(entry.n);
  const head = <ShareHead title={entry.heading} sub={fromCompanion(entry.companion)} palette={palette} />;
  return <>
    {!headed && <>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 26, textAlign: 'right' }}>{entry.heading}</Text>
      <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right', marginTop: -8 }}>{fromCompanion(entry.companion)}</Text>
    </>}
    {entry.source && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: headed ? 0 : -8 }}>{RAJAB_ADDED}</Text>}
    <Wordings parted={headed} entry={entry} head={head} palette={palette} />
    {jibril}
    {entry.grades && <Parted line={headed} gap={14}><Grades grades={entry.grades} head={head} palette={palette} /></Parted>}
    {chapter && (
      <Parted line={headed} gap={14}>
        <Text accessibilityRole="header" style={sectionHead(palette)}>من شرح ابن رجب</Text>
        <SharedCard uncapped="home" palette={palette} gap={8} shareHead={head} shareLabel="شارك شرح ابن رجب"><IbnRajab chapter={chapter} palette={palette} /></SharedCard>
      </Parted>
    )}
  </>;
}
