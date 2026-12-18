import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';
import { usePageWidth } from '@/ui/column';
import { CalendarDays, ChevronLeft, MapPin } from 'lucide-react-native';
import { ayatByQuote, factSources, kunyaName, namePieces, onePerHadith, pageLabel, pageSources, PROPHET_SAYS, saidBy, virtueGroups, volumeLabel, type AppPerson, type PersonFact, type PersonLink } from '@shared/tarajim';
import { surahName } from '@shared/quran/surahNames';
import { num } from '@shared/quran/arabicNumber';
import { sourceById } from '@shared/sources';
import { Text } from '@/ui/Text';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import type { Saves } from '@/ui/SaveButton';
import Chip from '@/ui/Chip';
import Button from '@/ui/Button';
import BattleMap from '@/components/battles/BattleMap';
import LitAyat from '@/components/quran/text/LitAyat';
import { ayahMushafWords } from '@/lib/mushaf';
import { openAyahPage, openBookPage, goTo, openBattle } from '@/lib/ways';
import { siyarPlace } from '@shared/readerBooks';
import { placeSources } from '@shared/drawingCards';
import type { AppBattle } from '@shared/battles/battle';
import IconButton from '@/ui/IconButton';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { PAGE_GUTTER, washOf, type Palette } from '@/lib/theme';
import { personName, sentenceName, titleLabel, unvowelled } from '@/lib/tarajim';
import { bareName } from '@shared/tarajimLine';
import { agesOf, either, placesOf, wordsEither, yearsOf } from '@shared/tarajimReadings';
import { personLifeAndStories } from '@/lib/life';
import { battleOf } from '@/lib/battles';
import { storyAyatOf } from '@/lib/links';
import { StoryLinkRow } from '@/components/stories/StoryParts';
import { citeSource } from '@shared/quiz/sources';
import LifeTimeline from '@/components/LifeTimeline';
import { FEATURE_ICON } from '@/components/featureIcons';
import Tabs from '@/ui/Tabs';
import FactCells, { type FactCell } from '@/ui/FactCells';
import TitleCells from '@/ui/TitleCells';
import QuoteBar from '@/ui/QuoteBar';
import SahihSaying from '@/components/SahihSaying';
import SayingBand from '@/ui/SayingBand';
import OpenButton from '@/ui/OpenButton';
import OpenPart from '@/ui/OpenPart';
import { mukhtarSource } from '@/components/MukhtarCard';
import Preserved from '@/ui/Preserved';
import Reference from '@/ui/Reference';
import { bookState, useBooks } from '@/lib/books';
import { MUKHTAR_BOOK, mukhtarOfHeading, mukhtarSentence } from '@shared/lexicon/mukhtar';
import { traitWords } from '@shared/tarajimTraits';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { lifeSources, type LifeItem } from '@shared/events/lifeTimeline';
import type { QuizSource } from '@shared/quiz/sources';
import TiesRing, { TieSheet } from '@/components/TiesRing';
import { groupWord, tieWord, type Tie } from '@shared/tarajimGraph';
import { settledTies } from '@shared/peopleCards';
import { Credit } from '@/components/Credit';
import { useLinked } from '@/lib/linksOff';
import { hasTarjama } from '@shared/tarjamaText';
import { TarjamaCard, tarjamaSource } from '@/components/Tarjama';

const siyar = sourceById('siyar')!;
const body = (palette: Palette) => ({ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' as const });
const muted = (palette: Palette) => ({ color: palette.muted, fontSize: 14, textAlign: 'right' as const });

function Part({ n, title, palette, children, above, row, lead, cap = false, source, head, pad, gap = 10, saves, bleed = false, onSpot, press }: { n: number; title: string; palette: Palette; children: React.ReactNode;
  lead?: React.ReactNode; cap?: boolean;
  pad?: number; gap?: number; saves?: Saves; bleed?: boolean; onSpot?: (title: string, view: PartSpot | null) => void;
  press?: { onPress: () => void; hint: string };
  head: React.ReactNode;
  above?: React.ReactNode;
  row?: React.ReactNode;
  source?: QuizSource[] }) {
  return (
    <View style={{ gap: 8 }} ref={onSpot && (view => onSpot(title, view))}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 15, textAlign: 'right' }}>{num(n)} · {title}</Text>
      {above}
      <SharedCard palette={palette} gap={gap} pad={pad} clip={pad === 0} bleed={bleed} row={row} lead={lead} cap={cap} saves={saves} source={source && sourcesOf(source)} shareLabel={`شارك ${title}`} onPress={press?.onPress} accessibilityHint={press?.hint}
        shareHead={<>{head}<Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right', paddingHorizontal: 8 }}>{title}</Text></>}>{children}</SharedCard>
    </View>
  );
}

const namesOf = (person: AppPerson) => [personName(person), ...person.kunya.map(fact => fact.text), ...person.laqab.map(fact => fact.text)];

function PageOf({ fact, palette }: { fact: PersonFact; palette: Palette }) {
  if (!fact.refs.length) return null;
  const books = sourcesOf(pageSources(fact.refs, { text: fact.text, by: saidBy(fact) }));
  return <SourceLine named={books} sources={books} label={pageLabel(fact.refs)} palette={palette} small />;
}

function VirtueList({ person, palette, marked, only = false }: { person: AppPerson; palette: Palette; marked?: number; only?: boolean }) {
  const names = namesOf(person);
  const kept = (at: number) => !only || at === marked;
  const groups = virtueGroups(person.virtues).map(group => ({ ...group, items: group.items.filter(({ fact, at }) => !fact.sahih && kept(at)) })).filter(group => group.items.length);
  const sahih = onePerHadith(virtueGroups(person.virtues).flatMap(group => group.items.filter(({ fact }) => fact.sahih).map(item => ({ ...item, prophet: group.by === PROPHET_SAYS })))
    .sort((a, b) => Number(b.prophet) - Number(a.prophet) || a.at - b.at)).filter(({ at, also }) => kept(at) || also.includes(marked ?? -1));
  const prophet = groups.find(group => group.by === PROPHET_SAYS);
  return <>
    {prophet && (
      <SayingBand by={PROPHET_SAYS} tone={palette.amber} palette={palette}>
        {prophet.items.map(({ fact, at }) => (
          <QuoteBar key={at} quoted tone={palette.amber} isnad={fact.isnad} pieces={namePieces(fact.text, names)} palette={palette} marked={at === marked}
            foot={<PageOf fact={fact} palette={palette} />} />
        ))}
      </SayingBand>
    )}
    {(sahih.length > 0 || groups.some(group => group !== prophet)) && (
      <View style={{ padding: 16, gap: 14 }}>
        {sahih.map(({ fact, at, also, prophet: his }) => (
          <SahihSaying key={at} fact={fact} names={names} palette={palette} tone={his ? palette.amber : undefined} marked={at === marked || also.includes(marked ?? -1)} />
        ))}
        {groups.filter(group => group !== prophet).flatMap(group => group.items.map(({ fact, at }) => (
          <QuoteBar key={at} isnad={fact.isnad} pieces={namePieces(fact.text, names)} palette={palette}
            marked={at === marked} foot={<PageOf fact={fact} palette={palette} />} />
        )))}
      </View>
    )}
  </>;
}

export function Virtues({ person, palette, marked, only = false }: { person: AppPerson; palette: Palette; marked?: number; only?: boolean }) {
  return <>
    <VirtueList person={person} palette={palette} marked={marked} only={only} />
    <Credit facts={only && marked !== undefined ? [person.virtues[marked]] : person.virtues} palette={palette} />
  </>;
}

function Looks({ person, palette }: { person: AppPerson; palette: Palette }) {
  useBooks();
  const words = bookState('mukhtar') === 'on' ? traitWords(person.appearance).flatMap(word => {
    const found = mukhtarOfHeading(word.heading);
    const sentence = found && mukhtarSentence(found.at, word.sentence);
    return found && sentence ? [{ ...word, found: { ...found, passage: sentence } }] : [];
  }) : [];
  const [open, setOpen] = useState<(typeof words)[number] | undefined>();
  const names = namesOf(person);
  const f = person.sex === 'FEMALE';
  return <>
    <View style={{ padding: 16, gap: 14 }}>
      {person.appearance.map((fact, i) => (
        <Text key={i} style={{ ...body(palette), fontSize: 18, lineHeight: 34, paddingTop: i ? 14 : 0, borderTopWidth: i ? 1 : 0, borderColor: washOf(palette, 'rule') }}>
          {namePieces(fact.lead ? `${fact.lead} ${fact.text}` : fact.text, names).map((piece, at) => (piece.name ? <Text key={at} style={{ color: palette.ink, fontWeight: '700' }}>{piece.text}</Text> : piece.text))}
        </Text>
      ))}
      {words.length > 0 && <View style={{ gap: 8, paddingTop: 14, borderTopWidth: 1, borderColor: washOf(palette, 'rule') }}>
        <Text accessibilityRole="header" style={muted(palette)}>{f ? 'معاني كلماتها' : 'معاني كلماته'}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {words.map(word => <Chip key={word.heading} label={word.label} on={open?.heading === word.heading} grow palette={palette}
            accessibilityLabel={`معنى «${word.label}» في ${MUKHTAR_BOOK}`} onPress={() => setOpen(open?.heading === word.heading ? undefined : word)} />)}
        </View>
        {open && <View style={{ gap: 4, paddingTop: 6 }}>
          <QuoteBar palette={palette}>
            <Preserved passage={open.found.passage} quran={palette.quote} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
          </QuoteBar>
          <Reference sources={mukhtarSource(open.found)} palette={palette} />
          <View style={{ flexDirection: 'row' }}>
            <OpenButton what="المادة" label={`افتح المادة كاملة في ${MUKHTAR_BOOK}`} onPress={() => goTo({ pathname: '/lexicon-entry', params: { at: String(open.found.at) } })} />
          </View>
        </View>}
      </View>}
    </View>
    <Credit facts={person.appearance} palette={palette} quotes />
  </>;
}

function personCells(person: AppPerson, islam = false): FactCell[] {
  const f = person.sex === 'FEMALE';
  const { year, month, place, age } = person.died;
  const months = wordsEither(month);
  return [
    ...(islam && person.islamAge.length ? [{ key: 'islam', label: f ? 'أسلمت وعمرها' : 'أسلم وعمره', readings: [{ value: agesOf(person.islamAge) }] }] : []),
    ...(year.length ? [{ key: 'year', Icon: CalendarDays, label: f ? 'وفاتها' : 'وفاته', readings: [{ value: yearsOf(year) }, ...(islam && months ? [{ value: months }] : [])] }] : []),
    ...(islam && !year.length && months ? [{ key: 'month', label: f ? 'شهر وفاتها' : 'شهر وفاته', readings: [{ value: months }] }] : []),
    ...(place.length ? [{ key: 'place', Icon: MapPin, label: f ? 'ماتت في' : 'مات في', readings: [{ value: placesOf(place) }] }] : []),
    ...(age.length ? [{ key: 'age', label: f ? 'عمرها عند وفاتها' : 'عمره عند وفاته', readings: [{ value: agesOf(age) }] }] : []),
  ];
}

export function PersonBrief({ person, palette, onOpen }: { person: AppPerson; palette: Palette; onOpen?: () => void }) {
  const cells = personCells(person);
  const names = namesOf(person);
  const hint = `يفتح ترجمة ${sentenceName(person)}`;
  return (
    <View>
      {onOpen ? <OpenPart onPress={onOpen} hint={hint}><TitleCells title={personName(person)} line={nameLine(person)} cells={cells} palette={palette} /></OpenPart>
        : <TitleCells title={personName(person)} line={nameLine(person)} cells={cells} palette={palette} />}
      {person.virtues.length > 0 && (
        <View style={{ padding: 16, paddingTop: 14, gap: 14 }}>
          {onePerHadith(virtueGroups(person.virtues).flatMap(group => group.items.map(item => ({ ...item, prophet: group.by === PROPHET_SAYS })))).map(({ fact, at, prophet: his }) => (fact.sahih
            ? <SahihSaying key={at} fact={fact} names={names} palette={palette} tone={his ? palette.amber : undefined} onOpen={onOpen} hint={hint} />
            : onOpen ? <OpenPart key={at} onPress={onOpen} hint={hint}><QuoteBar pieces={namePieces(fact.text, names)} palette={palette} tone={his ? palette.amber : undefined} /></OpenPart>
            : <QuoteBar key={at} pieces={namePieces(fact.text, names)} palette={palette}
              tone={his ? palette.amber : undefined} />
          ))}
        </View>
      )}
    </View>
  );
}
export const nameLine = (person: AppPerson) => (person.fullName && bareName(person.fullName.text) !== bareName(personName(person)) ? person.fullName.text : undefined);
export const briefFacts = (person: AppPerson) => [...(person.fullName ? [person.fullName] : []), ...person.virtues, ...person.died.year, ...person.died.place, ...person.died.age];

function Line({ label, palette, children }: { label: string; palette: Palette; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
      <Text style={{ color: palette.muted, fontSize: 14, paddingTop: 4 }}>{label}</Text>
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

function Names({ links, palette, onPerson, onShow }: { links: PersonLink[]; palette: Palette; onPerson?: (slug: string) => void; onShow: (link: PersonLink) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6 }}>
      {links.map(link => (
        <View key={link.slug} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Button variant="plain" label={personName(link)} onPress={onPerson && link.inApp ? () => onPerson(link.slug) : () => onShow(link)} />
          {link.disputed && <Text style={muted(palette)}>(على خلاف)</Text>}
        </View>
      ))}
    </View>
  );
}

const suffixOf = (person: AppPerson) => (person.sex === 'FEMALE' ? 'ها' : 'ه');

function ties(person: AppPerson) {
  const s = suffixOf(person);
  const spouses = person.spouses;
  const fathers = person.parents.filter(p => p.sex === 'MALE');
  const mothers = person.parents.filter(p => p.sex === 'FEMALE');
  return [
    { label: `أبو${s}`, links: fathers },
    { label: `أم${s}`, links: mothers },
    { label: spouses.length > 1 ? `أزواج${s}` : `زوج${s}`, links: spouses },
    { label: `أولاد${s}`, links: settledTies(person.slug, 'child', person.children) },
    { label: `إخوت${s}`, links: person.siblings },
    ...(['amm', 'amma', 'khal'] as const).map(kin => {
      const links = person.cousins.filter(link => link.kin === kin);
      return { label: links.length === 1 ? tieWord('cousin', links[0].sex, person.sex, kin) : groupWord('cousin', person.sex, links.length, [kin]), links };
    }),
    { label: person.sex === 'FEMALE' ? 'صحبت' : 'صحب', links: person.companionOf },
  ].filter(tie => tie.links.length > 0);
}

const BOOK_SAYS = /^و?(?:قيل|يقال)/u;

export function PersonNames({ person, palette, others = true, line: lined = true }: { person: AppPerson; palette: Palette; others?: boolean; line?: boolean }) {
  const otherNames = [...new Map([...(person.otherNames ?? []), ...person.nameVariants].map(fact => [bareName(fact.text), fact.text])).values()];
  const line = { color: palette.ink, fontSize: 15, lineHeight: 26, textAlign: 'right' } as const;
  return (
    <View style={{ gap: 2 }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>{personName(person)}</Text>
      {lined && nameLine(person) && <Text style={line}>{nameLine(person)}</Text>}
      {others && otherNames.map(name => (
        <Text key={name} style={line}>{BOOK_SAYS.test(unvowelled(name)) ? name : <><Text style={{ color: palette.muted, fontSize: 14 }}>وقيل </Text>{name}</>}</Text>
      ))}
    </View>
  );
}

export function PersonHero({ person, palette, linked: asked, onOpen }: { person: AppPerson; palette: Palette; linked?: boolean; onOpen?: () => void }) {
  const linked = useLinked(asked);
  const tree = () => goTo({ pathname: '/nasab', params: { slug: person.slug } });
  const kunya = either(person.kunya.map(fact => kunyaName(fact.text)));
  const laqabs = [...new Map(person.laqab.map(fact => [bareName(kunyaName(fact.text)), kunyaName(fact.text)])).values()]
    .filter(laqab => !person.titles.some(title => bareName(title.name) === bareName(laqab)));
  const f = person.sex === 'FEMALE';
  const head = <ShareHead title={personName(person)} palette={palette} />;
  return (
    <SharedCard palette={palette} pad={0} gap={0} clip source={heroSources(person)} shareLabel={`شارك ${sentenceName(person)}`} shareHead={head}
      saves={{ kind: 'person', item: person.slug, text: sentenceName(person) }}
      row={linked && person.fullName && <IconButton name="النسب" Icon={FEATURE_ICON.nasab} label={f ? 'شجرة نسبها، وقارنها بغيرها' : 'شجرة نسبه، وقارنه بغيره'} onPress={tree} />}>
      <View style={{ padding: 16, paddingBottom: 14, gap: 10 }}>
        {onOpen ? <OpenPart onPress={onOpen} hint={`يفتح ترجمة ${sentenceName(person)}`} style={{ gap: 10 }}>
          <PersonNames person={person} palette={palette} />
          {kunya && <Text style={{ ...body(palette), lineHeight: 28 }}><Text style={{ color: palette.muted, fontSize: 14 }}>{`كنيت${suffixOf(person)} `}</Text>{kunya}</Text>}
        </OpenPart> : <>
          <PersonNames person={person} palette={palette} />
          {kunya && <Text style={{ ...body(palette), lineHeight: 28 }}><Text style={{ color: palette.muted, fontSize: 14 }}>{`كنيت${suffixOf(person)} `}</Text>{kunya}</Text>}
        </>}
        {laqabs.length + person.titles.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {laqabs.map(laqab => <Chip key={laqab} label={laqab} on={false} small role="text" accessibilityLabel={`لقب${suffixOf(person)} ${laqab}`} palette={palette} />)}
            {person.titles.map(title => (
              <Chip key={title.title} label={titleLabel(title)} on={false} small role={linked && title.shared ? 'button' : 'text'} palette={palette}
                onPress={linked && title.shared ? () => goTo({ pathname: '/people', params: { title: title.title, at: String(Date.now()) } }) : undefined} />
            ))}
          </View>
        )}
      </View>
      {onOpen ? <OpenPart onPress={onOpen} hint={`يفتح ترجمة ${sentenceName(person)}`}><FactCells cells={personCells(person, true)} palette={palette} /></OpenPart>
        : <FactCells cells={personCells(person, true)} palette={palette} />}
    </SharedCard>
  );
}

export type PartSpot = ComponentRef<typeof View>;
const PARTS_FOR_INDEX = 3;

export function PersonLife({ person, palette, linked, marked, onPerson }: { person: AppPerson; palette: Palette; linked: boolean; marked?: string;
  onPerson?: (slug: string) => void }) {
  const [tie, setTie] = useState<Pick<Tie, 'to' | 'link' | 'reversed'> | undefined>();
  const showBattle = (link: PersonLink) => (linked && battleOf(link.slug) ? openBattle(link.slug) : setTie({ to: link.slug, link }));
  const { items: lifeItems, undated } = useMemo(() => personLifeAndStories(person), [person]);
  const f = person.sex === 'FEMALE';
  const drawn = new Set(lifeItems.map(item => item.open?.slug));
  const battles = uniq(person.battles).filter(b => !drawn.has(b.slug));
  const life = [...battles, ...person.absentFrom];
  return <>
    {lifeItems.length > 0 && <LifeTimeline items={lifeItems} palette={palette} inCard linked={linked} marked={marked} />}
    {battles.length > 0 && <Line label={f ? 'شهدت' : 'شهد'} palette={palette}><Names links={battles} palette={palette} onPerson={onPerson} onShow={showBattle} /></Line>}
    {person.absentFrom.length > 0 && <Line label={f ? 'غابت عن' : 'غاب عن'} palette={palette}><Names links={uniq(person.absentFrom)} palette={palette} onPerson={onPerson} onShow={showBattle} /></Line>}
    {life.length > 0 && <Credit facts={life} palette={palette} quotes />}
    {undated.length > 0 && <View>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{lifeItems.length > 0 ? 'قصص لم تُذكر سنتها' : (f ? 'قصصها' : 'قصصه')}</Text>
      {undated.map((story, i) => <StoryLinkRow key={story.slug} story={story} palette={palette} first={i === 0} />)}
    </View>}
    <TieSheet tie={tie} onClose={() => setTie(undefined)} palette={palette} />
  </>;
}

export type PersonMark = { virtue?: number; tie?: string; life?: string };

export function PersonPage({ person, palette, linked: asked, marked, onPerson: asOpen, jump }: { person: AppPerson; palette: Palette; linked?: boolean; marked?: PersonMark;
  onPerson?: (slug: string) => void; jump?: (y: number) => void }) {
  const linked = useLinked(asked);
  const onPerson = linked ? asOpen : undefined;
  const width = usePageWidth();
  const [tie, setTie] = useState<Pick<Tie, 'to' | 'link' | 'reversed'> | undefined>();
  const showLink = (link: PersonLink) => setTie({ to: link.slug, link });
  const [tiesView, setTiesView] = useState<DrawingOrText>('drawing');
  const { items: lifeItems, undated } = useMemo(() => personLifeAndStories(person), [person]);
  const f = person.sex === 'FEMALE';
  const drawn = new Set(lifeItems.map(item => item.open?.slug));
  const battles = uniq(person.battles).filter(b => !drawn.has(b.slug));
  const life = [...battles, ...person.absentFrom];
  const places = mapBattles(person, lifeItems);
  const ayat = person.ayat.filter(fact => typeof fact.value === 'string');
  const told = storyAyatOf(person.slug, ayat.map(fact => fact.value as string));
  const allRevealed = ayat.every(fact => fact.kind === 'REVEALED_ABOUT');
  const hasLife = life.length > 0 || lifeItems.length > 0 || undated.length > 0;
  const tieList = ties(person);
  const head = <ShareHead title={personName(person)} palette={palette} />;
  const spots = useRef(new Map<string, PartSpot>());
  const page = useRef<PartSpot>(null);
  const onSpot = jump && ((title: string, view: PartSpot | null) => { if (view) spots.current.set(title, view); });
  const parts = [
    person.virtues.length > 0 && (f ? 'مناقبها' : 'مناقبه'),
    person.appearance.length > 0 && (f ? 'صفتها' : 'صفته'),
    hasLife && (f ? 'حياتها' : 'حياته'),
    places.length > 0 && (f ? 'أماكنها' : 'أماكنه'),
    tieList.length > 0 && (f ? 'صلاتها' : 'صلاته'),
    (ayat.length > 0 || told.length > 0) && (allRevealed ? (f ? 'آيات نزلت فيها' : 'آيات نزلت فيه') : (f ? 'آيات فيها' : 'آيات فيه')),
    hasTarjama(person.entry) && (f ? 'ترجمتها' : 'ترجمته'),
  ].filter((title): title is string => !!title);
  let n = 0;
  return <View ref={page} style={{ gap: 18 }}>
    <PersonHero person={person} palette={palette} linked={linked} />
    {jump && parts.length >= PARTS_FOR_INDEX && (
      <View accessibilityRole="toolbar" accessibilityLabel="أقسام الصفحة" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {parts.map(title => <Chip key={title} label={title} on={false} small palette={palette} onPress={() => { const to = spots.current.get(title); if (to && page.current) to.measureLayout(page.current, (_x, y) => jump(y), () => {}); }} />)}
      </View>
    )}

    {person.virtues.length > 0 && (
      <Part head={head} n={++n} title={f ? 'مناقبها' : 'مناقبه'} palette={palette} pad={0} gap={0} onSpot={onSpot} cap={marked?.virtue === undefined}
        lead={linked && <OpenButton label={f ? 'افتح مناقبها' : 'افتح مناقبه'} onPress={() => goTo({ pathname: '/virtues', params: { slug: person.slug } })} />}>
        <Virtues person={person} palette={palette} marked={marked?.virtue} />
      </Part>
    )}

    {person.appearance.length > 0 && (
      <Part head={head} n={++n} title={f ? 'صفتها' : 'صفته'} palette={palette} pad={0} gap={0} onSpot={onSpot}>
        <Looks person={person} palette={palette} />
      </Part>
    )}

    {hasLife && (
      <Part head={head} n={++n} title={f ? 'حياتها' : 'حياته'} palette={palette} source={lifeSources(lifeItems)} onSpot={onSpot} cap={marked?.life === undefined}
        saves={lifeItems.length > 0 ? { kind: 'life', item: person.slug, text: `${f ? 'حياتها' : 'حياته'}: ${sentenceName(person)}` } : undefined}
        lead={linked && <OpenButton label={f ? 'افتح حياتها' : 'افتح حياته'} onPress={() => goTo({ pathname: '/life', params: { slugs: person.slug } })} />}>
        <PersonLife person={person} palette={palette} linked={linked} marked={marked?.life} onPerson={onPerson} />
      </Part>
    )}

    {places.length > 0 && (
      <Part head={head} n={++n} title={f ? 'أماكنها' : 'أماكنه'} palette={palette} pad={0} gap={0} bleed onSpot={onSpot} source={placesSources(places, person, lifeItems)}>
        <BattleMap places={places.map(battle => ({ name: battle.place!.name, at: battle.place!.at }))} palette={palette}
          onPin={names => { const at = places.find(battle => names.includes(battle.place!.name)); if (at && linked) openBattle(at.slug); }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 12, paddingHorizontal: PAGE_GUTTER }}>
          {places.map(battle => <Chip key={battle.slug} label={battle.name} on={false} small palette={palette} onPress={linked ? () => openBattle(battle.slug) : undefined} />)}
        </View>
      </Part>
    )}

    {tieList.length > 0 && (
      <Part head={head} n={++n} title={f ? 'صلاتها' : 'صلاته'} palette={palette} bleed={tiesView === 'drawing'} onSpot={onSpot} saves={{ kind: 'ties', item: person.slug, text: `${f ? 'صلاتها' : 'صلاته'}: ${sentenceName(person)}` }}
        above={<Tabs palette={palette} label="كيف تُعرض الصلات" value={tiesView} onChange={setTiesView} options={DRAWING_OR_TEXT} />}
        row={linked && <>
          <OpenButton label={f ? 'افتح صلاتها' : 'افتح صلاته'} onPress={() => goTo({ pathname: '/ties', params: { slug: person.slug } })} />
        </>}>
        {tiesView === 'drawing'
          ? <TiesRing slug={person.slug} width={Math.min(width - 2 * PAGE_GUTTER, 480)} palette={palette} onPick={onPerson} onShow={setTie} marked={marked?.tie} />
          : tieList.map(tie => <Line key={tie.label} label={tie.label} palette={palette}><Names links={tie.links} palette={palette} onPerson={onPerson} onShow={showLink} /></Line>)}
        <Credit facts={tieList.flatMap(tie => tie.links)} palette={palette} quotes />
      </Part>
    )}

    {(ayat.length > 0 || told.length > 0) && (
      <Part head={head} n={++n} palette={palette} source={[...factSources(ayat, true), ...told.flatMap(({ ayat: set }) => set.refs.map(citeSource))]} onSpot={onSpot}
        title={allRevealed ? (f ? 'آيات نزلت فيها' : 'آيات نزلت فيه') : (f ? 'آيات فيها' : 'آيات فيه')}>
        {ayatByQuote(ayat).map(({ facts, keys }) => (
          <View key={keys.join(' ')} style={{ gap: 8 }}>
            <LitAyat ayat={keys.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={keys} palette={palette} />
            <AyahPageLink keys={keys} label={`${ayatName(keys)}${facts.some(fact => fact.kind === 'REVEALED_ABOUT') && !allRevealed ? (f ? ' · نزلت فيها' : ' · نزلت فيه') : ''}`} linked={linked} palette={palette} />
            {facts.map(fact => (fact.sahih
              ? <SahihSaying key={fact.text} fact={fact} names={namesOf(person)} palette={palette} />
              : <QuoteBar key={fact.text} pieces={namePieces(fact.text, namesOf(person))} palette={palette} size={17} />))}
          </View>
        ))}
        {told.map(({ story, ayat: set, keys }) => (
          <View key={story.slug + set.from} style={{ gap: 8 }}>
            <LitAyat ayat={keys.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={keys} palette={palette} />
            <AyahPageLink keys={keys} label={ayatName(keys)} linked={linked} palette={palette} />
            <StoryLinkRow story={story} palette={palette} />
          </View>
        ))}
        {ayat.length > 0 && <Credit facts={ayat} palette={palette} quotes />}
      </Part>
    )}
    {hasTarjama(person.entry) && (
      <Part head={head} n={++n} title={f ? 'ترجمتها' : 'ترجمته'} palette={palette} source={[tarjamaSource(person.entry)]} onSpot={onSpot}
        press={{ onPress: () => openBookPage('siyar', siyarPlace(person.entry.volume, Number(person.entry.from))), hint: f ? 'يفتح ترجمتها في سير أعلام النبلاء' : 'يفتح ترجمته في سير أعلام النبلاء' }}
        row={<OpenButton label={f ? 'افتح ترجمتها' : 'افتح ترجمته'} onPress={() => openBookPage('siyar', siyarPlace(person.entry.volume, Number(person.entry.from)))} />}>
        <TarjamaCard slug={person.slug} palette={palette} />
      </Part>
    )}
    <TieSheet tie={tie} onClose={() => setTie(undefined)} palette={palette} />
  </View>;
}

function AyahPageLink({ keys, label, linked, palette }: { keys: string[]; label: string; linked: boolean; palette: Palette }) {
  return linked
    ? <Button variant="plain" label={label} Icon={ChevronLeft} onPress={() => openAyahPage(keys[0])} />
    : <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{label}</Text>;
}

function heroSources(person: AppPerson) {
  const { book, part } = volumeLabel(person.entry.volume);
  const at = person.entry.toVolume !== undefined && part !== undefined
    ? `${num(part)}/${num(Number(person.entry.from))} – ${num(volumeLabel(person.entry.toVolume).part ?? person.entry.toVolume)}/${num(Number(person.entry.to))}`
    : `${part !== undefined ? `${num(part)}/` : ''}${num(Number(person.entry.from))}${person.entry.to && person.entry.to !== person.entry.from ? `–${num(Number(person.entry.to))}` : ''}`;
  const entry: QuizSource = { book, author: 'الذهبي', at, url: siyar.link.url, ...(siyar.edition && { edition: siyar.edition }) };
  const facts = [...(person.fullName ? [person.fullName] : []), ...(person.otherNames ?? []), ...person.nameVariants, ...person.kunya, ...person.laqab,
    ...person.titles, ...person.islamAge, ...person.died.year, ...person.died.month, ...person.died.place, ...person.died.age];
  return sourcesOf([entry, ...factSources(facts, true)]);
}

function mapBattles(person: AppPerson, life: LifeItem[]) {
  const slugs = [...person.battles.map(link => link.slug), ...life.flatMap(item => (item.open?.to === 'battle' ? [item.open.slug] : []))];
  return [...new Set(slugs)].flatMap(slug => battleOf(slug) ?? []).filter(battle => battle.place)
    .sort((a, b) => (a.year?.value ?? Infinity) - (b.year?.value ?? Infinity));
}
const placesSources = (places: AppBattle[], person: AppPerson, life: LifeItem[]): QuizSource[] => [
  ...factSources(person.battles.filter(link => places.some(battle => battle.slug === link.slug)), true),
  ...lifeSources(life.filter(item => places.some(battle => battle.slug === item.open?.slug))),
  ...placeSources(places),
];

function ayatName(keys: string[]) {
  const runs: [number, number, number][] = [];
  for (const [surah, ayah] of keys.map(key => key.split(':').map(Number))) {
    const last = runs[runs.length - 1];
    if (last && last[0] === surah && last[2] === ayah - 1) last[2] = ayah;
    else runs.push([surah, ayah, ayah]);
  }
  const named = runs.map(([surah, first, last], i) => `${i && runs[i - 1][0] === surah ? '' : `${surahName(surah)} `}${num(first)}${last > first ? `–${num(last)}` : ''}`);
  return named.join('، ');
}

function uniq(links: PersonLink[]) {
  return links.filter((link, i) => links.findIndex(other => other.slug === link.slug) === i);
}
