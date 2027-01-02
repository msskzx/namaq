import { Fragment, useContext, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useDrawingWidth } from '@/ui/column';
import { BookOpen, CalendarDays, MapPin } from 'lucide-react-native';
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
import { DoorWall } from '@/ui/SectionDoors';
import Button from '@/ui/Button';
import { openBookPage, goTo, openBattle, openNasab, openPersonMap, openPersonTitles } from '@/lib/ways';
import { siyarPlace } from '@shared/readerBooks';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { PAGE_GUTTER, washOf, type Palette } from '@/lib/theme';
import { allPeople, nasabSlugs, ofName, pageTitle, personName, PROPHET, sentenceName, tiesGraph, titlesHeading } from '@/lib/tarajim';
import { bareName, disputedFather, lineOf, nasabNote } from '@shared/tarajimLine';
import { agesOf, either, placesOf, wordsEither, yearsOf } from '@shared/tarajimReadings';
import { personLifeAndStories } from '@/lib/life';
import { battleOf } from '@/lib/battles';
import { StoryLinkRow } from '@/components/stories/StoryParts';
import LifeTimeline from '@/components/LifeTimeline';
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
import type { DrawingOrText } from '@shared/drawingText';
import DrawingSwap from '@/ui/DrawingSwap';
import { lifeSources, type LifeItem } from '@shared/events/lifeTimeline';
import { withNote, type QuizSource } from '@shared/quiz/sources';
import { nasabSources } from '@shared/drawingCards';
import { NasabTree } from '@/components/NasabTree';
import TiesRing, { TieSheet } from '@/components/TiesRing';
import { groupWord, tieGroups, tieName, tieWord, type Tie } from '@shared/tarajimGraph';
import { settledTies } from '@shared/peopleCards';
import { Credit } from '@/components/Credit';
import { useLinked } from '@/lib/linksOff';
import { hasTarjama } from '@shared/tarjamaText';
import { cardPages, TarjamaCard, tarjamaSource } from '@/components/Tarjama';
import { AyatCards } from '@/components/tarajim/PersonAyat';
import { itemSources, personAyat } from '@/lib/personAyat';
import SectionHead from '@/components/SectionHead';
import PictureTitle from '@/ui/SectionHead';
import type { HeadArt } from '@/ui/headArt';
import PersonPlaces, { personPlaces, personPlacesSources, pinsOf } from '@/components/tarajim/PersonPlaces';
import { cardNames } from '@shared/tarajimNames';
import NameChips from '@/components/tarajim/NameChips';
import { personLine } from '@/lib/sectionLines';

const PICTURES = { virtues: 'person', looks: 'looks', life: 'life', places: 'atlas', nasab: 'nasab', titles: 'titles', ties: 'ties', ayat: 'ayat', tarjama: 'tafsir' } as const satisfies Record<string, HeadArt>;

const siyar = sourceById('siyar')!;
const body = (palette: Palette) => ({ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' as const });
const muted = (palette: Palette) => ({ color: palette.muted, fontSize: 14, textAlign: 'right' as const });

function Part({ title, picture, big = false, alone = false, palette, children, above, row, source, note, head, pad, gap = 10, saves, bleed = false, aside, press, ...end }: CardEnd & { title: string; picture?: HeadArt; big?: boolean; alone?: boolean; palette: Palette; children: React.ReactNode;
  aside?: string;
  sourceLine?: React.ComponentProps<typeof SharedCard>['sourceLine'];
  pad?: number; gap?: number; saves?: Saves; bleed?: boolean;
  press?: { onPress: () => void; hint: string };
  head: React.ReactNode;
  above?: React.ReactNode;
  row?: React.ReactNode;
  source?: QuizSource[]; note?: string }) {
  return (
    <View style={{ gap: 8 }}>
      {alone ? null : big && picture ? <PictureTitle Icon={BookOpen} art={picture} title={title} sub={aside} palette={palette} /> : <SectionHead title={title} aside={aside} size={big ? 24 : 22} palette={palette} />}
      {above}
      <SharedCard palette={palette} gap={gap} pad={pad} clip={pad === 0} bleed={bleed} row={row} {...end} saves={saves} source={source && (note ? withNote(sourcesOf(source), note) : sourcesOf(source))} shareLabel={`شارك ${title}`} onPress={press?.onPress} accessibilityHint={press?.hint}
        shareHead={<>{head}<Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right', paddingHorizontal: 8 }}>{title}</Text></>}>{children}</SharedCard>
    </View>
  );
}

export const namesOf = (person: AppPerson) => [personName(person), ...person.kunya.map(fact => fact.text), ...person.laqab.map(fact => fact.text)];

function PageOf({ facts, palette, by = saidBy }: { facts: PersonFact[]; palette: Palette; by?: (fact: PersonFact) => string | undefined }) {
  const refs = facts.flatMap(fact => fact.refs);
  if (!refs.length) return null;
  const books = sourcesOf(facts.flatMap(fact => pageSources(fact.refs, { text: fact.text, by: by(fact) })));
  return <SourceLine named={books} sources={books} label={pageLabel(refs)} palette={palette} small />;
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
            foot={<PageOf facts={[fact]} palette={palette} />} />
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
            marked={at === marked} foot={<PageOf facts={[fact]} palette={palette} />} />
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

function otherNamesOf(person: AppPerson) {
  const readings = [...(person.otherNames ?? []), ...person.nameVariants];
  return [...Map.groupBy(readings, fact => bareName(fact.text)).values()];
}

const nameContext: Record<string, string> = {
  'siyar-v4-89-khubayb-ibn-yasaf#a_33': 'اسم أبيه',
  'siyar-v4-84-ammar-ibn-yasir#a_38': 'في نسبه',
  'siyar-v5-103-abu-masud-al-badri#a_37': 'في نسبه',
};

const nameSource = (fact: PersonFact) => fact.by.length ? fact.by.join('، ') : 'نقله الذهبي';

const namesUnder = (person: AppPerson) => [nameLine(person), ...otherNamesOf(person)].filter(Boolean);

export function PersonNames({ person, palette, others = true, line: lined = true, headed = false, sources = false }: { person: AppPerson; palette: Palette; others?: boolean; sources?: boolean; line?: boolean; headed?: boolean }) {
  const otherNames = otherNamesOf(person);
  const line = { color: palette.ink, fontSize: 15, lineHeight: 26, textAlign: 'right' } as const;
  if (headed && !(lined && nameLine(person)) && !(others && otherNames.length)) return null;
  return (
    <View style={{ gap: 2 }}>
      {!headed && <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>{pageTitle(person)}</Text>}
      {lined && nameLine(person) && <Text style={line}>{nameLine(person)}</Text>}
      {others && otherNames.map(facts => {
        const [fact] = facts;
        const context = fact.id && nameContext[fact.id];
        const note = [context, ...new Set(facts.map(nameSource)), facts.some(reading => reading.disputed) && 'على خلاف'].filter(Boolean).join('، ');
        return <View key={fact.id ?? fact.text}>
          <Text style={line}>{fact.text}<Text style={{ color: palette.muted, fontSize: 14 }}>{` (${note})`}</Text></Text>
          {sources && <PageOf facts={facts} by={nameSource} palette={palette} />}
        </View>;
      })}
    </View>
  );
}

function HeroBody({ children }: { children: React.ReactNode }) {
  const onPage = useContext(OpenCards);
  return <View style={{ paddingTop: onPage ? 0 : 14, paddingBottom: 14, paddingHorizontal: onPage ? PAGE_GUTTER : 14, gap: 14 }}>{children}</View>;
}

export function PersonHero({ person, palette, linked: asked, onOpen, headed = false }: { person: AppPerson; palette: Palette; linked?: boolean; onOpen?: () => void; headed?: boolean }) {
  const linked = useLinked(asked);
  const head = <><CopyTitle>{pageTitle(person)}</CopyTitle><ShareHead title={pageTitle(person)} palette={palette} /></>;
  const about = <>
    <PersonNames person={person} palette={palette} headed={headed} sources={linked && !onOpen} />
    <FactPairs facts={personFacts(person)} ruled={!headed || !!namesUnder(person).length} palette={palette} />
  </>;
  return (
    <SharedCard uncapped="short" palette={palette} pad={0} gap={0} clip source={heroSources(person)} shareLabel={`شارك ${sentenceName(person)}`} shareHead={head}
      saves={{ kind: 'person', item: person.slug, text: sentenceName(person) }}>
      <HeroBody>
        {onOpen ? <OpenPart onPress={onOpen} hint={`يفتح ترجمة ${sentenceName(person)}`} style={{ gap: 12 }}>{about}</OpenPart> : about}
        <NameChips person={person} linked={linked} heading={titlesHeading(person)} palette={palette} />
      </HeroBody>
    </SharedCard>
  );
}

const FEWEST_DOORS = 3;
const SHORTEST_LINE = 3;

type LifeProps = { person: AppPerson; palette: Palette; linked: boolean; onPerson?: (slug: string) => void };

const battlesUndrawn = (person: AppPerson, lifeItems: LifeItem[]) => {
  const drawn = new Set(lifeItems.map(item => item.open?.slug));
  return uniq(person.battles).filter(b => !drawn.has(b.slug));
};

export const hasBattleLines = (person: AppPerson) => person.absentFrom.length > 0 || battlesUndrawn(person, personLifeAndStories(person).items).length > 0;

export function PersonBattles({ person, palette, linked, onPerson }: LifeProps) {
  const [tie, setTie] = useState<Pick<Tie, 'to' | 'link' | 'reversed'> | undefined>();
  const showBattle = (link: PersonLink) => (linked && battleOf(link.slug) ? openBattle(link.slug) : setTie({ to: link.slug, link }));
  const battles = useMemo(() => battlesUndrawn(person, personLifeAndStories(person).items), [person]);
  const f = person.sex === 'FEMALE';
  const life = [...battles, ...person.absentFrom];
  return <>
    {battles.length > 0 && <Line label={f ? 'شهدت' : 'شهد'} palette={palette}><Names links={battles} palette={palette} onPerson={onPerson} onShow={showBattle} /></Line>}
    {person.absentFrom.length > 0 && <Line label={f ? 'غابت عن' : 'غاب عن'} palette={palette}><Names links={uniq(person.absentFrom)} palette={palette} onPerson={onPerson} onShow={showBattle} /></Line>}
    {life.length > 0 && <Credit facts={life} palette={palette} quotes />}
    <TieSheet tie={tie} onClose={() => setTie(undefined)} palette={palette} />
  </>;
}

export function PersonLife({ marked, ...props }: LifeProps & { marked?: string }) {
  const { person, palette, linked } = props;
  const { items: lifeItems, undated } = useMemo(() => personLifeAndStories(person), [person]);
  return <>
    {lifeItems.length > 0 && <LifeTimeline items={lifeItems} palette={palette} inCard linked={linked} marked={marked} />}
    <PersonBattles {...props} />
    {undated.length > 0 && <View>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{lifeItems.length > 0 ? 'قصص لم تُذكر سنتها' : (person.sex === 'FEMALE' ? 'قصصها' : 'قصصه')}</Text>
      {undated.map((story, i) => <StoryLinkRow key={story.slug} story={story} palette={palette} first={i === 0} />)}
    </View>}
  </>;
}

export type PersonMark = { virtue?: number; tie?: string; life?: string };

type PartKey = 'virtues' | 'looks' | 'life' | 'places' | 'nasab' | 'titles' | 'ties' | 'ayat' | 'tarjama';
type PersonPart = { key: PartKey; title: string; line: string; art: typeof PICTURES[PartKey]; open: () => void; view?: React.ReactNode };

function usePersonParts({ person, palette, linked, marked, onPerson, big = false, alone = false }: { person: AppPerson; palette: Palette; linked: boolean; marked?: PersonMark; big?: boolean; alone?: boolean;
  onPerson?: (slug: string) => void }) {
  const width = useDrawingWidth();
  const [tie, setTie] = useState<Pick<Tie, 'to' | 'link' | 'reversed'> | undefined>();
  const showLink = (link: PersonLink) => setTie({ to: link.slug, link });
  const [tiesView, setTiesView] = useState<DrawingOrText>('drawing');
  const [ayahAt, setAyahAt] = useState(0);
  const { items: lifeItems, undated } = useMemo(() => personLifeAndStories(person), [person]);
  const f = person.sex === 'FEMALE';
  const battles = battlesUndrawn(person, lifeItems);
  const life = [...battles, ...person.absentFrom];
  const places = personPlaces(person, lifeItems);
  const [placeKind, setPlaceKind] = useState('all');
  const mapped = pinsOf(places).length > 0;
  const openMap = () => openPersonMap(person.slug, placeKind);
  const ayahItems = personAyat(person);
  const openTarjama = () => openBookPage('siyar', siyarPlace(person.entry.volume, Number(person.entry.from)), person.entry.number ? { head: `${person.entry.number} - ` } : {});
  const openVirtues = () => goTo({ pathname: '/virtues', params: { slug: person.slug } });
  const openAyat = (at?: string) => goTo({ pathname: '/person-ayat', params: at ? { slug: person.slug, at } : { slug: person.slug } });
  const hasLife = life.length > 0 || lifeItems.length > 0 || undated.length > 0;
  const tieList = ties(person);
  const line = useMemo(() => lineOf(person, allPeople()), [person]);
  const head = <><CopyTitle>{pageTitle(person)}</CopyTitle><ShareHead title={pageTitle(person)} palette={palette} /></>;
  const openPart = (part: PagePart) => () => goTo({ pathname: '/person-part', params: { slug: person.slug, part } });
  const all: (PersonPart | false)[] = [
    person.virtues.length > 0 && { key: 'virtues', title: f ? 'مناقبها' : 'مناقبه', line: personLine('virtues', person), art: PICTURES.virtues, open: openVirtues, view: (
      <Part head={head} big={big} alone={alone} picture={PICTURES.virtues} title={f ? 'مناقبها' : 'مناقبه'} palette={palette} pad={0} gap={0} uncapped={marked?.virtue === undefined ? undefined : 'opened'}
        whole={linked && <OpenButton label={f ? 'افتح مناقبها' : 'افتح مناقبه'} onPress={openVirtues} />} sourceLine={() => null}>
        <Virtues person={person} palette={palette} marked={marked?.virtue} open={linked ? { onPress: openVirtues, hint: f ? 'يفتح مناقبها' : 'يفتح مناقبه' } : undefined} />
      </Part>
    ) },
    person.appearance.length > 0 && { key: 'looks', title: f ? 'صفتها' : 'صفته', line: personLine('looks', person), art: PICTURES.looks, open: openPart('looks'), view: (
      <Part head={head} big={big} alone={alone} picture={PICTURES.looks} title={f ? 'صفتها' : 'صفته'} uncapped="home" palette={palette} pad={0} gap={0}>
        <Looks person={person} palette={palette} />
      </Part>
    ) },
    hasLife && { key: 'life', title: f ? 'حياتها' : 'حياته', line: personLine('life', person), art: PICTURES.life, open: openPart('life'), view: (
      <Part head={head} big={big} alone={alone} picture={PICTURES.life} title={f ? 'حياتها' : 'حياته'} palette={palette} source={lifeSources(lifeItems)} uncapped={marked?.life === undefined && !alone ? undefined : 'opened'}
        saves={lifeItems.length > 0 ? { kind: 'life', item: person.slug, text: `${f ? 'حياتها' : 'حياته'}: ${sentenceName(person)}` } : undefined}
        lead={linked && <OpenButton what={alone ? 'حياتهم معًا' : undefined} label={f ? 'افتح حياتها' : 'افتح حياته'} onPress={() => goTo({ pathname: '/life', params: { slugs: person.slug } })} />}>
        <PersonLife person={person} palette={palette} linked={linked} marked={marked?.life} onPerson={onPerson} />
      </Part>
    ) },
    (places.fought.length > 0 || places.lived.length > 0) && { key: 'places', title: f ? 'أماكنها' : 'أماكنه', line: personLine('places', person), art: PICTURES.places, open: openPart('places'), view: (
      <Part head={head} big={big} alone={alone} title={f ? 'أماكنها' : 'أماكنه'} uncapped="home" palette={palette} pad={0} gap={0} bleed
        source={personPlacesSources(places, person, lifeItems)}
        lead={linked && mapped && <OpenButton what="الخريطة الكاملة" label="افتح الخريطة الكاملة" onPress={openMap} />}>
        <PersonPlaces places={places} f={f} linked={linked} picked={placeKind} onPick={setPlaceKind} palette={palette} onMap={openMap} />
      </Part>
    ) },
    big && linked && line.length >= SHORTEST_LINE && { key: 'nasab', title: f ? 'نسبها' : 'نسبه', line: personLine('nasab', person), art: PICTURES.nasab, open: () => openNasab(nasabSlugs(person)), view: (
      <Part head={head} big={big} alone={alone} picture={PICTURES.nasab} title={f ? 'نسبها' : 'نسبه'} palette={palette} source={nasabSources(person, allPeople())} note={nasabNote(line)}
        lead={<OpenButton label={f ? 'افتح نسبها' : 'افتح نسبه'} onPress={() => openNasab(nasabSlugs(person))} />}>
        <NasabTree slugs={[person.slug]} palette={palette} meetings={false} text={false} inCard />
      </Part>
    ) },
    linked && cardNames(person).length > 0 && { key: 'titles', title: titlesHeading(person), line: personLine('titles', person), art: PICTURES.titles, open: () => openPersonTitles(person.slug) },
    tieList.length > 0 && { key: 'ties', title: f ? 'صلاتها' : 'صلاته', line: personLine('ties', person), art: PICTURES.ties, open: openPart('ties'), view: (
      <Part head={head} big={big} alone={alone} picture={PICTURES.ties} title={f ? 'صلاتها' : 'صلاته'} palette={palette} bleed={tiesView === 'drawing'} uncapped={marked?.tie === undefined && !alone ? undefined : 'opened'} saves={{ kind: 'ties', item: person.slug, text: `${f ? 'صلاتها' : 'صلاته'}: ${sentenceName(person)}` }}
        row={<DrawingSwap value={tiesView} onChange={setTiesView} />}
        lead={linked && <OpenButton label={f ? 'افتح صلاتها' : 'افتح صلاته'} onPress={() => goTo({ pathname: '/ties', params: { slug: person.slug } })} />}>
        {tiesView === 'drawing'
          ? <TiesRing slug={person.slug} width={width - 2 * PAGE_GUTTER} palette={palette} onPick={onPerson} onShow={setTie} marked={marked?.tie} />
          : tieList.map(tie => <Line key={tie.label} label={tie.label} palette={palette}><Names links={tie.links} palette={palette} onPerson={onPerson} onShow={showLink} /></Line>)}
        <Credit facts={tieList.flatMap(tie => tie.links)} palette={palette} quotes />
      </Part>
    ) },
    ayahItems.items.length > 0 && { key: 'ayat', title: ayahItems.title, line: personLine('ayat', person), art: PICTURES.ayat, open: () => openAyat(), view: (
      <Part head={head} big={big} alone={alone} picture={PICTURES.ayat} palette={palette} source={ayahItems.items.flatMap(itemSources)} title={ayahItems.title} bare
        aside={ayahItems.items.length > 1 ? `${num(ayahAt + 1)} من ${num(ayahItems.items.length)}` : undefined}
        lead={linked && <OpenButton label={`افتح ${ayahItems.title}`} onPress={() => openAyat()} />}>
        <AyatCards items={ayahItems.items} palette={palette} revealedMark={ayahItems.revealedMark} onIndex={setAyahAt} onOpen={linked ? openAyat : undefined} />
      </Part>
    ) },
    hasTarjama(person.entry) && { key: 'tarjama', title: f ? 'ترجمتها' : 'ترجمته', line: personLine('tarjama', person), art: PICTURES.tarjama, open: openTarjama, view: (
      <Part head={head} big={big} alone={alone} picture={PICTURES.tarjama} title={f ? 'ترجمتها' : 'ترجمته'} palette={palette} source={[tarjamaSource(person.entry, cardPages(person.entry))]}
        press={{ onPress: openTarjama, hint: f ? 'يفتح ترجمتها في سير أعلام النبلاء' : 'يفتح ترجمته في سير أعلام النبلاء' }}
        lead={<OpenButton label={f ? 'افتح ترجمتها' : 'افتح ترجمته'} onPress={openTarjama} />}>
        <TarjamaCard slug={person.slug} palette={palette} />
      </Part>
    ) },
  ];
  return { parts: all.filter(part => !!part), sheet: <TieSheet tie={tie} onClose={() => setTie(undefined)} palette={palette} /> };
}

const FIRST_DOORS: readonly PartKey[] = ['life', 'virtues'];

function PartDoors({ parts, palette }: { parts: readonly PersonPart[]; palette: Palette }) {
  const first = FIRST_DOORS.flatMap(key => parts.filter(part => part.key === key));
  const ordered = [...first, ...parts.filter(part => !first.includes(part))];
  return <DoorWall doors={ordered.map(({ title, line, art, open }) => ({ label: title, line, art, open }))} palette={palette} />;
}

const PART_PAGES = { looks: 'صفة', life: 'حياة', places: 'أماكن', ties: 'صلات' } as const satisfies Partial<Record<PartKey, string>>;
type PagePart = keyof typeof PART_PAGES;
const isPagePart = (part: string): part is PagePart => part in PART_PAGES;
export const partHead = (part: string, person: AppPerson) => (isPagePart(part) ? { title: `${PART_PAGES[part]} ${ofName(person)}`, line: personLine(part, person), art: PICTURES[part] } : undefined);

export function PersonPartView({ person, part, palette, onPerson }: { person: AppPerson; part: string; palette: Palette; onPerson: (slug: string) => void }) {
  const { parts, sheet } = usePersonParts({ person, palette, linked: true, onPerson, alone: true });
  return <>{parts.find(each => each.key === part)?.view}{sheet}</>;
}

export function PersonPage({ person, palette, linked: asked, marked, onPerson, headed = false }: { person: AppPerson; palette: Palette; linked?: boolean; marked?: PersonMark; headed?: boolean;
  onPerson?: (slug: string) => void }) {
  const linked = useLinked(asked);
  const { parts, sheet } = usePersonParts({ person, palette, linked, marked, onPerson: linked ? onPerson : undefined, big: headed });
  const doors = headed && linked && parts.filter(part => part.key !== 'nasab' && part.key !== 'titles').length >= FEWEST_DOORS;
  return <View style={{ gap: headed ? 44 : 18 }}>
    <PersonHero person={person} palette={palette} linked={linked} headed={headed} />
    {doors ? <PartDoors parts={parts} palette={palette} /> : parts.map(part => <Fragment key={part.key}>{part.view}</Fragment>)}
    {sheet}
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

function uniq(links: PersonLink[]) {
  return links.filter((link, i) => links.findIndex(other => other.slug === link.slug) === i);
}
