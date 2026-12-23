import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Check, CircleStop, Download } from 'lucide-react-native';
import { bookOf } from '@shared/books';
import { placeOf, sahihName, searchSahih, type SahihHadith, type SahihIndex, type SahihRoute } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import type { Passage } from '@shared/bookText';
import { babWords, routeWords } from '@shared/hadith/reportText';
import Preserved from '@/ui/Preserved';
import { Text } from '@/ui/Text';
import Card, { CardWithRow } from '@/ui/Card';
import type { Source } from '@/ui/sourceSlot';
import Folded from '@/ui/Folded';
import Reference from '@/ui/Reference';
import Button from '@/ui/Button';
import TapRow from '@/ui/TapRow';
import OpenPart from '@/ui/OpenPart';
import FactCells from '@/ui/FactCells';
import BarStrip from '@/ui/BarStrip';
import Ring from '@/ui/Ring';
import ShareBar from '@/ui/ShareBar';
import Empty from '@/ui/Empty';
import { SearchField } from '@/ui/Field';
import LoadingDots from '@/ui/LoadingDots';
import ProgressBar from '@/ui/ProgressBar';
import SizeEase from '@/ui/SizeEase';
import ZoomOpen from '@/ui/ZoomOpen';
import type { Palette } from '@/lib/theme';
import { addBook, bookProgress, stopBook, useBooks } from '@/lib/books';
import { lastOpened, type SahihState } from '@/lib/sahih';
import { openBab, openKitab, sahihWay } from '@/lib/ways';
import { useLinked } from '@/lib/linksOff';


const body = (palette: Palette, big = false) => ({ color: palette.ink, fontSize: big ? 21 : 19, lineHeight: big ? 40 : 36, textAlign: 'right' as const });
const pagesName = (pages: number[]) => (pages.length > 1 ? `ص ${num(pages[0])}–${num(pages[pages.length - 1])}` : `ص ${num(pages[0])}`);

export const sahihPage = (book: SahihIndex, shamela: number) => `https://shamela.ws/book/${book.shamela}/${shamela}`;

export function SahihRouteView({ book, n, route, palette, big, selectable = true, drawn }: { book: SahihIndex; n: number; route: SahihRoute; palette: Palette; big?: boolean; selectable?: boolean; drawn?: ReactNode }) {
  const { chain, words } = routeWords(book.slug, n, route);
  const place = `${sahihName(book, n, num, route.route)}، ج ${num(route.volume)}، ${pagesName(route.pages)}`;
  return (
    <View style={{ gap: 10 }}>
      {drawn ?? <SahihWords chain={chain} words={words} touching palette={palette} big={big} selectable={selectable} />}
      <Reference sources={[{ line: book.title, places: [place], editions: [book.edition], quotes: [{ text: '', cite: place, url: sahihPage(book, route.shamela) }] }]} palette={palette} />
    </View>
  );
}

export function SahihWords({ chain, words, touching = false, palette, big, selectable = true }: { chain?: Passage; words: Passage | readonly Passage[]; touching?: boolean; palette: Palette; big?: boolean; selectable?: boolean }) {
  return (
    <Text style={body(palette, big)}>
      {chain ? <Preserved passage={chain} quran={palette.quote} selectable={selectable} style={{ color: palette.muted }} /> : null}
      {chain && !touching ? ' ' : null}
      <Preserved passage={words} quran={palette.quote} selectable={selectable} />
    </Text>
  );
}

export function SahihHead({ book, n, also = [], palette }: { book: SahihIndex; n: number; also?: number[]; palette: Palette }) {
  const place = placeOf(book, n);
  const bab = place?.bab?.title ? place.bab : undefined;
  const linked = useLinked();
  const where = place && `${place.kitab.title}${bab ? ` › ${bab.title}` : ''}`;
  return <>
    {place && (linked
      ? <View style={{ flexDirection: 'row' }}><Button variant="plain" label={where!} onPress={() => (bab ? openBab(book.slug, place.kitab.n, place.kitab.babs.indexOf(bab)) : openKitab(book.slug, place.kitab.n))} /></View>
      : <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>{where}</Text>)}
    {book.headingsBy === 'nawawi' && bab && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right', marginTop: -10 }}>تبويب النووي</Text>}
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, textAlign: 'right' }}>{`${book.title} ${[n, ...also].map(each => num(each)).join(' - ')}`}</Text>
  </>;
}

export function SahihHadithView({ book, hadith, palette, onOpen, hint, drawn }: { book: SahihIndex; hadith: SahihHadith; palette: Palette; onOpen?: () => void; hint?: string; drawn?: { route: number; node: ReactNode } }) {
  const [first, ...rest] = hadith.routes;
  const drawnAt = (at: number) => (drawn?.route === at ? drawn.node : undefined);
  return (
    <View style={{ gap: 12 }}>
      {onOpen ? <OpenPart onPress={onOpen} hint={hint ?? 'يفتح الحديث'}><SahihRouteView book={book} n={hadith.n} route={first} palette={palette} big selectable={false} /></OpenPart>
        : <SahihRouteView book={book} n={hadith.n} route={first} palette={palette} big drawn={drawnAt(0)} />}
      {rest.length > 0 && (
        <Folded credit={`طرق أخرى عند ${book.slug === 'muslim' ? 'مسلم' : 'البخاري'} (${num(rest.length)})`} palette={palette}>
          {rest.map((route, i) => <SahihRouteView key={`${route.route}-${i}`} book={book} n={hadith.n} route={route} palette={palette} drawn={drawnAt(i + 1)} />)}
        </Folded>
      )}
    </View>
  );
}

export function SahihHadithCard({ book, hadith, palette }: { book: SahihIndex['slug']; hadith: SahihHadith; palette: Palette }) {
  const numbers = [hadith.n, ...(hadith.also ?? [])].map(n => num(n)).join(' - ');
  return (
    <ZoomOpen way={sahihWay(book, hadith.n)}>{open => <Card palette={palette} pad={[10, 14]} gap={4} accessibilityRole="link" accessibilityHint="يفتح الحديث" onPress={open}>
      <Text accessibilityLabel={`الحديث ${numbers}`} style={{ color: palette.ink, fontSize: 15, textAlign: 'right' }}>{numbers}</Text>
      <Preserved passage={routeWords(book, hadith.n, hadith.routes[0]).words} quran={palette.quote} lines={3} style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }} />
      {hadith.routes.length > 1 && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${num(hadith.routes.length)} طرق`}</Text>}
    </Card>}</ZoomOpen>
  );
}

function SahihDownloading({ slug, palette }: { slug: SahihIndex['slug']; palette: Palette }) {
  useBooks();
  const book = bookOf(slug);
  const share = bookProgress(slug);
  return (
    <Card palette={palette} gap={10}>
      <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right' }}>{share === undefined ? `ينزل ${book.title}` : `ينزل ${book.title}: ${num(Math.round(share * book.megabytes))} من ${num(book.megabytes)} م.ب`}</Text>
      {share === undefined ? <LoadingDots label={`ينزل ${book.title}`} /> : <ProgressBar share={share} label={`تنزيل ${book.title}`} palette={palette} />}
      <View style={{ flexDirection: 'row' }}><Button Icon={CircleStop} label="أوقف" accessibilityLabel={`أوقف تنزيل ${book.title}`} onPress={() => stopBook(slug)} /></View>
    </Card>
  );
}

export function SahihDownload({ slug, state, around = false, palette }: { slug: SahihIndex['slug']; state: SahihState; around?: boolean; palette: Palette }) {
  const book = bookOf(slug);
  const size = `${num(book.megabytes)} م.ب`;
  return (
    <SizeEase>{state === 'downloading' ? <SahihDownloading slug={slug} palette={palette} /> : <Card palette={palette} gap={8}>
      <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>{state === 'stale' ? `نسخة ${book.title} التي على جهازك أقدم من التطبيق، فنزّل النسخة الجديدة (${size}).`
        : around ? `لتقرأ ما قبل هذا الحديث وما بعده نزّل ${book.title} مرة واحدة (${size})، ثم يُقرأ بلا إنترنت.`
        : `نص ${book.title} يُنزَّل مرة واحدة (${size})، ثم يُقرأ بلا إنترنت.`}</Text>
      {state === 'failed' && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>لم يكتمل التنزيل، فأعد المحاولة.</Text>}
      <View style={{ flexDirection: 'row' }}><Button Icon={Download} variant="primary" label="نزّل الكتاب" onPress={() => { void addBook(slug); }} /></View>
    </Card>}</SizeEase>
  );
}

const babsName = (n: number) => (n === 1 ? 'باب واحد' : n === 2 ? 'بابان' : `${num(n)} ${n % 100 >= 3 && n % 100 <= 10 ? 'أبواب' : n % 100 >= 11 ? 'بابًا' : 'باب'}`);

const sizeOf = (kitab: SahihIndex['kitabs'][number]) => (kitab.from ? kitab.to - kitab.from + 1 : 0);

export function SahihShape({ book, note = true, onOpenBook, onOpenKitab, palette }: { book: SahihIndex; note?: boolean; onOpenBook?: () => void; onOpenKitab: (kitab: number) => void; palette: Palette }) {
  const [picked, setPicked] = useState<number | null>(null);
  const last = lastOpened(book.slug);
  const lastKitab = last ? book.kitabs.findIndex(kitab => last >= kitab.from && last <= kitab.to) : -1;
  const head = (
    <View style={{ flex: 1, gap: 2 }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 26, textAlign: 'right' }}>{book.title}</Text>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`${book.author} (ت ${num(book.died)}هـ)`}</Text>
    </View>
  );
  const name = (i: number) => {
    const kitab = book.kitabs[i];
    return `${kitab.title}${kitab.from ? `، ${num(kitab.from)}–${num(kitab.to)}` : ''}`;
  };
  return (
    <View style={{ gap: 12 }}>
      {onOpenBook ? <TapRow role="link" label={book.title} onPress={onOpenBook}>{head}</TapRow> : head}
      <View style={{ marginHorizontal: -14 }}>
        <FactCells palette={palette} cells={[
          { key: 'kitabs', label: 'كتبه', readings: [{ value: num(book.kitabs.length) }] },
          { key: 'hadith', label: 'أحاديثه', readings: [{ value: num(book.kitabs[book.kitabs.length - 1].to) }] },
        ]} />
      </View>
      <View style={{ marginTop: 22 }}>
        <BarStrip counts={book.kitabs.map(sizeOf)} picked={picked} onPick={setPicked} height={64} holdScroll={false}
          mark={lastKitab >= 0 ? lastKitab : undefined} name={name} label={`كتب ${book.title}، المس واسحب`}
          ends={[book.kitabs[0].title, book.kitabs[book.kitabs.length - 1].title]}
          onLift={i => { setPicked(null); onOpenKitab(book.kitabs[i].n); }} palette={palette} />
      </View>
      {(note || lastKitab >= 0) && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>
        {`${note ? 'كل خطّ كتابٌ من كتبه، طوله على قدر أحاديثه. المسه واسحب تر اسمه، وارفع إصبعك يُفتح.' : ''}${lastKitab >= 0 ? `${note ? ' ' : ''}المؤشر حيث وقفت.` : ''}`}
      </Text>}
    </View>
  );
}

export function SahihKitabList({ book, onOpen, onOpenBab, mark, open, found, here: showHere = false, palette, source }: { book: SahihIndex; onOpen: (kitab: number) => void; mark?: number; open?: number; palette: Palette;
  onOpenBab?: (kitab: number, bab: number) => void;
  here?: boolean;
  found?: Map<number, number[]>;
  source?: Source[] }) {
  const longest = Math.max(1, ...book.kitabs.map(sizeOf));
  const last = showHere ? lastOpened(book.slug) : undefined;
  return (
    <CardWithRow uncapped="later" palette={palette} pad={[8, 14]} source={source}>
      <View>
        <View style={{ position: 'absolute', right: 13.5, top: 20, bottom: 20, width: 1, backgroundColor: palette.rule }} />
        {book.kitabs.filter(kitab => !found || found.has(kitab.n)).map(kitab => {
          const here = last !== undefined && last >= kitab.from && last <= kitab.to;
          const answer = kitab.n === mark;
          const tone = here ? palette.accent : answer ? palette.green : palette.rule;
          return (
            <View key={kitab.n}>
              <TapRow role="link" label={answer ? `${kitab.title}، الجواب` : here ? `${kitab.title}، وقفت هنا` : kitab.title} onPress={() => onOpen(kitab.n)}
                style={{ gap: 10, paddingVertical: 8 }}>
                <View style={{ marginTop: 4 }}>
                  <Ring tone={tone} palette={palette}>
                    {answer ? <Check size={15} color={palette.green} /> : <Text style={{ color: here ? palette.ink : palette.muted, fontSize: 13 }}>{num(kitab.n)}</Text>}
                  </Ring>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>
                    {kitab.title}{here ? <Text style={{ color: palette.ink, fontSize: 14 }}>{'  · وقفت هنا'}</Text> : null}
                  </Text>
                  {sizeOf(kitab) > 0 && <ShareBar share={sizeOf(kitab) / longest} colour={tone} />}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: palette.muted, fontSize: 13 }}>{babsName(kitab.babs.length)}</Text>
                    <Text style={{ color: palette.muted, fontSize: 13 }}>{kitab.from ? `${num(kitab.from)}–${num(kitab.to)}` : ''}</Text>
                  </View>
                </View>
              </TapRow>
              {(open === kitab.n ? kitab.babs.map((_, at) => at) : found?.get(kitab.n) ?? []).filter(at => kitab.babs[at].title).map(at => onOpenBab
                ? <TapRow key={at} role="link" label={kitab.babs[at].title} onPress={() => onOpenBab(kitab.n, at)} style={{ paddingRight: 38 }}>
                  <Preserved passage={babWords(book.slug, kitab.n, kitab.babs[at].title)} quran={palette.quote} selectable={false} style={{ flex: 1, color: palette.ink, fontSize: 15, lineHeight: 26, textAlign: 'right' }} />
                </TapRow>
                : <Preserved key={at} passage={babWords(book.slug, kitab.n, kitab.babs[at].title)} quran={palette.quote} selectable={false} style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right', paddingBottom: 6, paddingRight: 38 }} />)}
            </View>
          );
        })}
      </View>
    </CardWithRow>
  );
}

export function SahihLook({ book, mark, palette }: { book: SahihIndex; mark?: number; palette: Palette }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<number | undefined>();
  const found = query.trim() ? searchSahih([{ index: book }], query, Infinity).babs : null;
  return (
    <View style={{ gap: 12 }}>
      <SearchField palette={palette} label={`ابحث في أبواب ${book.title}`} placeholder="ابحث بكلمات من الباب" value={query} onChangeText={setQuery} />
      {found
        ? found.length ? found.map(hit => {
          const kitab = book.kitabs.find(each => each.n === hit.kitab)!;
          return (
            <Card key={`${hit.kitab}-${hit.bab}`} palette={palette} pad={[10, 14]} gap={4}>
              <Text style={{ color: hit.kitab === mark ? palette.green : palette.muted, fontSize: 13, textAlign: 'right' }}>{kitab.title}</Text>
              <Preserved passage={babWords(book.slug, kitab.n, kitab.babs[hit.bab ?? 0].title)} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }} />
            </Card>
          );
        }) : <Empty text="لا باب فيه هذه الكلمات." palette={palette} />
        : <SahihKitabList book={book} mark={mark} open={open} onOpen={n => setOpen(was => (was === n ? undefined : n))} palette={palette} />}
    </View>
  );
}
