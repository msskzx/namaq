import { useContext, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useDrawingWidth } from '@/ui/column';
import { CalendarDays, MapPin } from 'lucide-react-native';
import { factSources, kunyaName, namePieces, onePerHadith, pageLabel, pageSources, PROPHET_SAYS, saidBy, virtueGroups, volumeLabel, type AppPerson, type PersonFact, type PersonLink } from '@shared/tarajim';
import { num } from '@shared/quran/arabicNumber';
import { sourceById } from '@shared/sources';
import { Text } from '@/ui/Text';
import { CopyTitle, CopyWords } from '@/ui/copySlot';
import type { CardEnd } from '@/ui/Card';
import { OpenCards } from '@/ui/cardContext';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import type { Saves } from '@/ui/SaveButton';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import Button from '@/ui/Button';
import BattleMap from '@/components/battles/BattleMap';
import { mapCities } from '@/components/battles/MapMarks';
import { openBookPage, goTo, openBattle, openPlace } from '@/lib/ways';
import { siyarPlace } from '@shared/readerBooks';
import { placeSources } from '@shared/drawingCards';
import type { AppBattle } from '@shared/battles/battle';
import { leadName, type LonLat } from '@shared/battles/map';
import { placeOf, placeTies } from '@shared/history';
import { HER_PLACES, PERSON_AT, placesOfPerson } from '@shared/placeTies';
import IconButton from '@/ui/IconButton';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { PAGE_GUTTER, washOf, type Palette } from '@/lib/theme';
import { pageTitle, personName, PROPHET, sentenceName, tiesGraph, unvowelled } from '@/lib/tarajim';
import { bareName, disputedFather } from '@shared/tarajimLine';
import { agesOf, either, placesOf, wordsEither, yearsOf } from '@shared/tarajimReadings';
import { personLifeAndStories } from '@/lib/life';
import { battleOf } from '@/lib/battles';
import { StoryLinkRow } from '@/components/stories/StoryParts';
import LifeTimeline from '@/components/LifeTimeline';
import { FEATURE_ICON } from '@/components/featureIcons';
import Tabs from '@/ui/Tabs';
import type { FactCell } from '@/ui/FactCells';
import FactPairs, { type PairedFact } from '@/ui/FactPairs';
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
import { citeSource, type QuizSource } from '@shared/quiz/sources';
import TiesRing, { TieSheet } from '@/components/TiesRing';
import { groupWord, tieGroups, tieName, tieWord, type Tie } from '@shared/tarajimGraph';
import { settledTies } from '@shared/peopleCards';
import { Credit } from '@/components/Credit';
import { useLinked } from '@/lib/linksOff';
import { hasTarjama } from '@shared/tarjamaText';
import { cardPages, TarjamaCard, tarjamaSource } from '@/components/Tarjama';
import { AyatCards, itemSources, personAyat } from '@/components/tarajim/PersonAyat';
import SectionHead from '@/components/SectionHead';
import NameChips from '@/components/tarajim/NameChips';

const PICTURES = {
  virtues: require('../../assets/person/rank.webp'),
  looks: require('../../assets/person/pool.webp'),
  life: require('../../assets/person/life.webp'),
  ties: require('../../assets/person/tree.webp'),
  ayat: require('../../assets/person/mushaf.webp'),
  tarjama: require('../../assets/person/book.webp'),
} as const;

const siyar = sourceById('siyar')!;
const body = (palette: Palette) => ({ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' as const });
const muted = (palette: Palette) => ({ color: palette.muted, fontSize: 14, textAlign: 'right' as const });

function Part({ title, picture, big = false, palette, children, above, row, source, head, pad, gap = 10, saves, bleed = false, aside, onSpot, press, ...end }: CardEnd & { title: string; picture?: number; big?: boolean; palette: Palette; children: React.ReactNode;
  aside?: string;
  sourceLine?: React.ComponentProps<typeof SharedCard>['sourceLine'];
  pad?: number; gap?: number; saves?: Saves; bleed?: boolean; onSpot?: (title: string, view: PartSpot | null) => void;
  press?: { onPress: () => void; hint: string };
  head: React.ReactNode;
  above?: React.ReactNode;
  row?: React.ReactNode;
  source?: QuizSource[] }) {
  return (
    <View style={{ gap: 8 }} ref={onSpot && (view => onSpot(title, view))}>
      <SectionHead picture={big ? picture : undefined} title={title} aside={aside} size={big ? 40 : 22} palette={palette} />
      {above}
      <SharedCard palette={palette} gap={gap} pad={pad} clip={pad === 0} bleed={bleed} row={row} {...end} saves={saves} source={source && sourcesOf(source)} shareLabel={`شارك ${title}`} onPress={press?.onPress} accessibilityHint={press?.hint}
        shareHead={<>{head}<Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right', paddingHorizontal: 8 }}>{title}</Text></>}>{children}</SharedCard>
    </View>
  );
}

export const namesOf = (person: AppPerson) => [personName(person), ...person.kunya.map(fact => fact.text), ...person.laqab.map(fact => fact.text)];

function PageOf({ fact, palette }: { fact: PersonFact; palette: Palette }) {
  if (!fact.refs.length) return null;
  const books = sourcesOf(pageSources(fact.refs, { text: fact.text, by: saidBy(fact) }));
  return <SourceLine named={books} sources={books} label={pageLabel(fact.refs)} palette={palette} small />;
}

type Opens = { onPress: () => void; hint: string };

function VirtueList({ person, palette, marked, only = false, open }: { person: AppPerson; palette: Palette; marked?: number; only?: boolean; open?: Opens }) {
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
          <QuoteBar key={at} open={open} quoted tone={palette.amber} isnad={fact.isnad} pieces={namePieces(fact.text, names)} palette={palette} marked={at === marked}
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
          <QuoteBar key={at} open={open} isnad={fact.isnad} pieces={namePieces(fact.text, names)} palette={palette}
            marked={at === marked} foot={<PageOf fact={fact} palette={palette} />} />
        )))}
      </View>
    )}
  </>;
}

export function Virtues({ person, palette, marked, only = false, open }: { person: AppPerson; palette: Palette; marked?: number; only?: boolean; open?: Opens }) {
  return <>
    <VirtueList person={person} palette={palette} marked={marked} only={only} open={open} />
    <Credit facts={only && marked !== undefined ? [person.virtues[marked]] : person.virtues} palette={palette} />
  </>;
}

const leadText = (fact: PersonFact) => (fact.lead ? `${fact.lead} ${fact.text}` : fact.text);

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
        <CopyWords key={`copy-${i}`}>{leadText(fact)}</CopyWords>
      ))}
      {person.appearance.map((fact, i) => (
        <Text key={i} style={{ ...body(palette), fontSize: 18, lineHeight: 34, paddingTop: i ? 14 : 0, borderTopWidth: i ? 1 : 0, borderColor: washOf(palette, 'rule') }}>
          {namePieces(leadText(fact), names).map((piece, at) => (piece.name ? <Text key={at} style={{ color: palette.ink, fontWeight: '700' }}>{piece.text}</Text> : piece.text))}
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

const deathWords = (f: boolean) => ({ year: f ? 'وفاتها' : 'وفاته', month: f ? 'شهر وفاتها' : 'شهر وفاته', place: f ? 'ماتت في' : 'مات في', age: f ? 'عمرها عند وفاتها' : 'عمره عند وفاته' });

function personCells(person: AppPerson): FactCell[] {
  const says = deathWords(person.sex === 'FEMALE');
  const { year, place, age } = person.died;
  return [
    ...(year.length ? [{ key: 'year', Icon: CalendarDays, label: says.year, readings: [{ value: yearsOf(year) }] }] : []),
    ...(place.length ? [{ key: 'place', Icon: MapPin, label: says.place, readings: [{ value: placesOf(place) }] }] : []),
    ...(age.length ? [{ key: 'age', label: says.age, readings: [{ value: agesOf(age) }] }] : []),
  ];
}

function personFacts(person: AppPerson): PairedFact[] {
  const f = person.sex === 'FEMALE';
  const says = deathWords(f);
  const { year, month, place, age } = person.died;
  const months = wordsEither(month);
  return [
    { label: `كنيت${suffixOf(person)}`, values: [either(person.kunya.map(fact => kunyaName(fact.text)))] },
    { label: f ? 'أسلمت وعمرها' : 'أسلم وعمره', values: [agesOf(person.islamAge)] },
    { label: year.length ? says.year : says.month, values: [yearsOf(year), months] },
    { label: says.age, values: [agesOf(age)] },
    { label: says.place, values: [placesOf(place)] },
  ].map(fact => ({ ...fact, values: fact.values.filter(Boolean) })).filter(fact => fact.values.length);
}

export function PersonBrief({ person, palette, onOpen }: { person: AppPerson; palette: Palette; onOpen?: () => void }) {
  const cells = personCells(person);
  const names = namesOf(person);
  const hint = `يفتح ترجمة ${sentenceName(person)}`;
  return (
    <View>
      <CopyTitle>{personName(person)}</CopyTitle>
      {onOpen ? <OpenPart onPress={onOpen} hint={hint}><TitleCells title={personName(person)} line={nameLine(person)} cells={cells} palette={palette} /></OpenPart>
        : <TitleCells title={personName(person)} line={nameLine(person)} cells={cells} palette={palette} />}
      {person.virtues.length > 0 && (
        <View style={{ paddingHorizontal: 14, paddingTop: 14, paddingBottom: 16, gap: 14 }}>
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
export function nameLine(person: AppPerson) {
  const name = person.fullName?.text;
  if (!name || bareName(name) === bareName(personName(person))) return;
  return disputedFather(person) && person.nasab.length > 1 ? name + ' (في النسب خلاف)' : name;
}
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
  const family = { parent: person.parents, spouse: person.spouses, child: settledTies(person.slug, 'child', person.children), sibling: person.siblings, cousin: person.cousins };
  const others = (kind: keyof typeof family) => family[kind].filter(link => link.slug !== PROPHET);
  const toProphet = tieGroups(tiesGraph(), person.slug).flatMap(({ kind, ties: found }) => {
    const tie = found.find(each => each.to === PROPHET);
    if (!tie || !(kind in family)) return [];
    const links = family[kind as keyof typeof family].filter(link => link.slug === PROPHET);
    return [{ label: tieName(tiesGraph(), { from: person.slug, ...tie }).word, links }];
  });
  const spouses = others('spouse');
  return [
    ...toProphet,
    { label: `أبو${s}`, links: others('parent').filter(p => p.sex === 'MALE') },
    { label: `أم${s}`, links: others('parent').filter(p => p.sex === 'FEMALE') },
    { label: spouses.length > 1 ? `أزواج${s}` : `زوج${s}`, links: spouses },
    { label: `أولاد${s}`, links: others('child') },
    { label: `إخوت${s}`, links: others('sibling') },
    ...(['amm', 'amma', 'khal'] as const).map(kin => {
      const links = others('cousin').filter(link => link.kin === kin);
      return { label: links.length === 1 ? tieWord('cousin', links[0].sex, person.sex, kin) : groupWord('cousin', person.sex, links.length, [kin]), links };
    }),
    { label: person.sex === 'FEMALE' ? 'صحبت' : 'صحب', links: person.companionOf },
  ].filter(tie => tie.links.length > 0);
}

const BOOK_SAYS = /^و?(?:قيل|يقال)/u;

const otherNamesOf = (person: AppPerson) => [...new Map([...(person.otherNames ?? []), ...person.nameVariants].map(fact => [bareName(fact.text), fact.text])).values()];
const namesUnder = (person: AppPerson) => [nameLine(person), ...otherNamesOf(person)].filter(Boolean);

export function PersonNames({ person, palette, others = true, line: lined = true, headed = false }: { person: AppPerson; palette: Palette; others?: boolean; line?: boolean; headed?: boolean }) {
  const otherNames = otherNamesOf(person);
  const line = { color: palette.ink, fontSize: 15, lineHeight: 26, textAlign: 'right' } as const;
  if (headed && !(lined && nameLine(person)) && !(others && otherNames.length)) return null;
  return (
    <View style={{ gap: 2 }}>
      {!headed && <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>{pageTitle(person)}</Text>}
      {lined && nameLine(person) && <Text style={line}>{nameLine(person)}</Text>}
      {others && otherNames.map(name => (
        <Text key={name} style={line}>{BOOK_SAYS.test(unvowelled(name)) ? name : <><Text style={{ color: palette.muted, fontSize: 14 }}>وقيل </Text>{name}</>}</Text>
      ))}
    </View>
  );
}

function HeroBody({ children }: { children: React.ReactNode }) {
  const onPage = useContext(OpenCards);
  return <View style={{ paddingTop: onPage ? 0 : 14, paddingBottom: 14, paddingHorizontal: onPage ? PAGE_GUTTER : 14, gap: 14 }}>{children}</View>;
}

export function PersonHero({ person, palette, linked: asked, onOpen, headed = false }: { person: AppPerson; palette: Palette; linked?: boolean; onOpen?: () => void; headed?: boolean }) {
  const linked = useLinked(asked);
  const tree = () => goTo({ pathname: '/nasab', params: { slug: person.slug } });
  const f = person.sex === 'FEMALE';
  const head = <><CopyTitle>{pageTitle(person)}</CopyTitle><ShareHead title={pageTitle(person)} palette={palette} /></>;
  const about = <>
    <PersonNames person={person} palette={palette} headed={headed} />
    <FactPairs facts={personFacts(person)} ruled={!headed || !!namesUnder(person).length} palette={palette} />
  </>;
  return (
    <SharedCard uncapped="short" palette={palette} pad={0} gap={0} clip source={heroSources(person)} shareLabel={`شارك ${sentenceName(person)}`} shareHead={head}
      saves={{ kind: 'person', item: person.slug, text: sentenceName(person) }}
      row={linked && person.fullName && <IconButton name="النسب" Icon={FEATURE_ICON.nasab} label={f ? 'شجرة نسبها، وقارنها بغيرها' : 'شجرة نسبه، وقارنه بغيره'} onPress={tree} />}>
      <HeroBody>
        {onOpen ? <OpenPart onPress={onOpen} hint={`يفتح ترجمة ${sentenceName(person)}`} style={{ gap: 12 }}>{about}</OpenPart> : about}
        <NameChips person={person} linked={linked} palette={palette} />
      </HeroBody>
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

export function PersonPage({ person, palette, linked: asked, marked, onPerson: asOpen, jump, headed = false }: { person: AppPerson; palette: Palette; linked?: boolean; marked?: PersonMark; headed?: boolean;
  onPerson?: (slug: string) => void; jump?: (y: number) => void }) {
  const linked = useLinked(asked);
  const onPerson = linked ? asOpen : undefined;
  const width = useDrawingWidth();
  const [tie, setTie] = useState<Pick<Tie, 'to' | 'link' | 'reversed'> | undefined>();
  const showLink = (link: PersonLink) => setTie({ to: link.slug, link });
  const [tiesView, setTiesView] = useState<DrawingOrText>('drawing');
  const [ayahAt, setAyahAt] = useState(0);
  const { items: lifeItems, undated } = useMemo(() => personLifeAndStories(person), [person]);
  const f = person.sex === 'FEMALE';
  const drawn = new Set(lifeItems.map(item => item.open?.slug));
  const battles = uniq(person.battles).filter(b => !drawn.has(b.slug));
  const life = [...battles, ...person.absentFrom];
  const fought = mapBattles(person, lifeItems);
  const lived = placesOfPerson(placeTies(), person.slug);
  const [placeKind, setPlaceKind] = useState('all');
  const ayahItems = personAyat(person);
  const openTarjama = () => openBookPage('siyar', siyarPlace(person.entry.volume, Number(person.entry.from)), person.entry.number ? { head: `${person.entry.number} - ` } : {});
  const openVirtues = () => goTo({ pathname: '/virtues', params: { slug: person.slug } });
  const openAyat = (at?: string) => goTo({ pathname: '/person-ayat', params: at ? { slug: person.slug, at } : { slug: person.slug } });
  const hasLife = life.length > 0 || lifeItems.length > 0 || undated.length > 0;
  const tieList = ties(person);
  const head = <><CopyTitle>{pageTitle(person)}</CopyTitle><ShareHead title={pageTitle(person)} palette={palette} /></>;
  const spots = useRef(new Map<string, PartSpot>());
  const page = useRef<PartSpot>(null);
  const onSpot = jump && ((title: string, view: PartSpot | null) => { if (view) spots.current.set(title, view); });
  const parts = [
    person.virtues.length > 0 && (f ? 'مناقبها' : 'مناقبه'),
    person.appearance.length > 0 && (f ? 'صفتها' : 'صفته'),
    hasLife && (f ? 'حياتها' : 'حياته'),
    (fought.length > 0 || lived.length > 0) && (f ? 'أماكنها' : 'أماكنه'),
    tieList.length > 0 && (f ? 'صلاتها' : 'صلاته'),
    ayahItems.items.length > 0 && ayahItems.title,
    hasTarjama(person.entry) && (f ? 'ترجمتها' : 'ترجمته'),
  ].filter((title): title is string => !!title);
  return <View ref={page} style={{ gap: jump ? 44 : 18 }}>
    <PersonHero person={person} palette={palette} linked={linked} headed={headed} />
    {jump && parts.length >= PARTS_FOR_INDEX && (
      <View accessibilityRole="toolbar" accessibilityLabel="أقسام الصفحة" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: CHIP_ROW_GAP }}>
        {parts.map(title => <Chip key={title} label={title} on={false} small palette={palette} onPress={() => { const to = spots.current.get(title); if (to && page.current) to.measureLayout(page.current, (_x, y) => jump(y), () => {}); }} />)}
      </View>
    )}

    {person.virtues.length > 0 && (
      <Part head={head} big={!!jump} picture={PICTURES.virtues} title={f ? 'مناقبها' : 'مناقبه'} palette={palette} pad={0} gap={0} onSpot={onSpot} uncapped={marked?.virtue === undefined ? undefined : 'opened'}
        whole={linked && <OpenButton label={f ? 'افتح مناقبها' : 'افتح مناقبه'} onPress={openVirtues} />} sourceLine={() => null}>
        <Virtues person={person} palette={palette} marked={marked?.virtue} open={linked ? { onPress: openVirtues, hint: f ? 'يفتح مناقبها' : 'يفتح مناقبه' } : undefined} />
      </Part>
    )}

    {person.appearance.length > 0 && (
      <Part head={head} big={!!jump} picture={PICTURES.looks} title={f ? 'صفتها' : 'صفته'} uncapped="home" palette={palette} pad={0} gap={0} onSpot={onSpot}>
        <Looks person={person} palette={palette} />
      </Part>
    )}

    {hasLife && (
      <Part head={head} big={!!jump} picture={PICTURES.life} title={f ? 'حياتها' : 'حياته'} palette={palette} source={lifeSources(lifeItems)} onSpot={onSpot} uncapped={marked?.life === undefined ? undefined : 'opened'}
        saves={lifeItems.length > 0 ? { kind: 'life', item: person.slug, text: `${f ? 'حياتها' : 'حياته'}: ${sentenceName(person)}` } : undefined}
        lead={linked && <OpenButton label={f ? 'افتح حياتها' : 'افتح حياته'} onPress={() => goTo({ pathname: '/life', params: { slugs: person.slug } })} />}>
        <PersonLife person={person} palette={palette} linked={linked} marked={marked?.life} onPerson={onPerson} />
      </Part>
    )}

    {(fought.length > 0 || lived.length > 0) && (
      <Part head={head} big={!!jump} title={f ? 'أماكنها' : 'أماكنه'} uncapped="home" palette={palette} pad={0} gap={0} bleed onSpot={onSpot}
        source={[...lived.flatMap(({ rows }) => rows.flatMap(row => row.refs.map(citeSource))), ...placesSources(fought, person, lifeItems)]}>
        <Places fought={fought} lived={lived} f={f} linked={linked} picked={placeKind} onPick={setPlaceKind} palette={palette} />
      </Part>
    )}

    {tieList.length > 0 && (
      <Part head={head} big={!!jump} picture={PICTURES.ties} title={f ? 'صلاتها' : 'صلاته'} palette={palette} bleed={tiesView === 'drawing'} uncapped={marked?.tie === undefined ? undefined : 'opened'} onSpot={onSpot} saves={{ kind: 'ties', item: person.slug, text: `${f ? 'صلاتها' : 'صلاته'}: ${sentenceName(person)}` }}
        above={<Tabs palette={palette} label="كيف تُعرض الصلات" value={tiesView} onChange={setTiesView} options={DRAWING_OR_TEXT} fill />}
        lead={linked && <OpenButton label={f ? 'افتح صلاتها' : 'افتح صلاته'} onPress={() => goTo({ pathname: '/ties', params: { slug: person.slug } })} />}>
        {tiesView === 'drawing'
          ? <TiesRing slug={person.slug} width={width - 2 * PAGE_GUTTER} palette={palette} onPick={onPerson} onShow={setTie} marked={marked?.tie} />
          : tieList.map(tie => <Line key={tie.label} label={tie.label} palette={palette}><Names links={tie.links} palette={palette} onPerson={onPerson} onShow={showLink} /></Line>)}
        <Credit facts={tieList.flatMap(tie => tie.links)} palette={palette} quotes />
      </Part>
    )}

    {ayahItems.items.length > 0 && (
      <Part head={head} big={!!jump} picture={PICTURES.ayat} palette={palette} source={ayahItems.items.flatMap(itemSources)} onSpot={onSpot} title={ayahItems.title} bare
        aside={ayahItems.items.length > 1 ? `${num(ayahAt + 1)} من ${num(ayahItems.items.length)}` : undefined}
        lead={linked && <OpenButton label={`افتح ${ayahItems.title}`} onPress={() => openAyat()} />}>
        <AyatCards items={ayahItems.items} palette={palette} revealedMark={ayahItems.revealedMark} onIndex={setAyahAt} onOpen={linked ? openAyat : undefined} />
      </Part>
    )}
    {hasTarjama(person.entry) && (
      <Part head={head} big={!!jump} picture={PICTURES.tarjama} title={f ? 'ترجمتها' : 'ترجمته'} palette={palette} source={[tarjamaSource(person.entry, cardPages(person.entry))]} onSpot={onSpot}
        press={{ onPress: openTarjama, hint: f ? 'يفتح ترجمتها في سير أعلام النبلاء' : 'يفتح ترجمته في سير أعلام النبلاء' }}
        lead={<OpenButton label={f ? 'افتح ترجمتها' : 'افتح ترجمته'} onPress={openTarjama} />}>
        <TarjamaCard slug={person.slug} palette={palette} />
      </Part>
    )}
    <TieSheet tie={tie} onClose={() => setTie(undefined)} palette={palette} />
  </View>;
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

type Lived = ReturnType<typeof placesOfPerson>;

function Places({ fought, lived, f, linked: asked, picked, onPick, palette }: { fought: AppBattle[]; lived: Lived; f: boolean; linked: boolean; picked: string; onPick: (kind: string) => void; palette: Palette }) {
  const linked = useLinked(asked);
  const kinds = [
    { key: 'all', label: 'الكل' },
    ...lived.map(({ kind }) => ({ key: kind as string, label: (f ? HER_PLACES : PERSON_AT)[kind] })),
    ...(fought.length > 0 ? [{ key: 'battles', label: 'الغزوات والمعارك' }] : []),
  ];
  const told = lived.find(({ kind }) => kind === picked);
  const all = pinsOf(fought, lived);
  const battles = told ? [] : fought;
  const shown = told ? [told] : picked === 'battles' ? [] : lived;
  const names = [...new Set(shown.flatMap(({ rows }) => rows.map(({ place }) => placeOf(place)!.name)))];
  const doubted = new Set(told && !told.disputed ? told.rows.filter(row => row.disputed).map(row => placeOf(row.place)!.name) : []);
  const open = (pin: string[]) => {
    const pinned = leadName(pin, mapCities());
    const battle = !names.includes(pinned) && battles.find(each => each.place!.name === pinned);
    if (battle) openBattle(battle.slug); else openPlace(pinned);
  };
  const row = { gap: 8, paddingVertical: 10, paddingHorizontal: PAGE_GUTTER, alignItems: 'center' } as const;
  const chips = <>
    {told?.disputed && <Chip role="text" label="على خلاف" on={false} small solid muted palette={palette} />}
    {names.map(name => (
      <Chip key={name} solid label={doubted.has(name) ? `${name} (على خلاف)` : name} on={false} small palette={palette} onPress={linked ? () => openPlace(name) : undefined} />
    ))}
    {battles.map(battle => <Chip key={battle.slug} solid label={battle.name} on={false} small palette={palette} onPress={linked ? () => openBattle(battle.slug) : undefined} />)}
  </>;
  const map = all.length > 0 && <BattleMap places={pinsOf(battles, shown)} frame={roomAround(all.map(({ at }) => at))} palette={palette} onPin={linked ? open : undefined} />;
  if (!linked) return (
    <View>
      {map}
      <View style={{ ...row, flexDirection: 'row', flexWrap: 'wrap' }}>
        {picked !== 'all' && <Text style={muted(palette)}>{kinds.find(({ key }) => key === picked)?.label}</Text>}
        {chips}
      </View>
    </View>
  );
  return (
    <View>
      {map}
      {lived.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="radiogroup" accessibilityLabel="ما يظهر من الأماكن" contentContainerStyle={row}
          style={all.length > 0 && { position: 'absolute', top: 0, left: 0, right: 0 }}>
          {kinds.map(({ key, label }) => <Chip key={key} solid role="radio" label={label} on={key === picked} small palette={palette} onPress={() => onPick(key)} />)}
        </ScrollView>
      )}
      <ScrollView key={picked} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={row} style={all.length > 0 && { position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        {chips}
      </ScrollView>
    </View>
  );
}

const ROOM_FOR_ROWS = 0.3;
const LEAST_ROOM = 3;

function roomAround(points: LonLat[]): LonLat[] {
  const lats = points.map(([, lat]) => lat);
  const [south, north] = [Math.min(...lats), Math.max(...lats)];
  const room = Math.max(LEAST_ROOM, (north - south) * ROOM_FOR_ROWS);
  return [...points, [points[0][0], north + room], [points[0][0], south - room]];
}

function pinsOf(fought: AppBattle[], lived: Lived) {
  const all = [...fought.map(battle => battle.place!), ...lived.flatMap(({ rows }) => rows.map(row => placeOf(row.place)!))];
  return [...new Map(all.flatMap(({ name, at }) => (at ? [[name, { name, at }] as const] : []))).values()];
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

function uniq(links: PersonLink[]) {
  return links.filter((link, i) => links.findIndex(other => other.slug === link.slug) === i);
}
