import { PROPHET_AGENT, PROPHET_LABEL } from '@shared/hadith';
import { View } from 'react-native';
import { openPerson } from '@/lib/ways';
import { findPerson, personName } from '@/lib/tarajim';
import { UNIT_WORDS, sideNames, unitFor, type AppBattle, type AppCite, type AppCited, type AppPersonLink } from '@shared/battles/battle';
import { num } from '@shared/quran/arabicNumber';
import { bukhariOrder } from '@shared/battles/roster';
import { Text } from '@/ui/Text';
import { CopyWords } from '@/ui/copySlot';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import Reference from '@/ui/Reference';
import { sourcesOf } from '@/ui/SourceLine';
import QuoteBar from '@/ui/QuoteBar';
import { citationKey } from '@shared/placeTies';
import { citeSource, judgmentCaption, uniqueSources } from '@shared/quiz/sources';
import Folded from '@/ui/Folded';
import TapRow from '@/ui/TapRow';
import SplitBar from '@/ui/SplitBar';
import UnitDots from '@/ui/UnitDots';
import type { Palette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';
import { DOUBT } from '@/lib/tieColours';

export const PROSE_INSET = 18;

export { battleLine } from '@shared/battles/battle';

export function PlaceQuotes({ refs, palette }: { refs: AppCite[]; palette: Palette }) {
  return <>{refs.map(ref => {
    const caption = judgmentCaption(ref);
    return <QuoteBar key={citationKey(ref)} isnad={ref.isnad} pieces={[{ text: ref.text }]} size={17} palette={palette}
      foot={caption && <Text style={{ color: palette.muted, fontSize: 14 }}>{caption}</Text>} />;
  })}</>;
}

export function Refs({ refs, palette }: { refs: AppCite[]; palette: Palette }) {
  return <Reference sources={sourcesOf(uniqueSources(refs.map(citeSource)))} palette={palette} />;
}

export function Readings({ values, palette }: { values: readonly (AppCited<unknown> | undefined)[]; palette: Palette }) {
  const readings = values.flatMap(value => value?.others ?? []);
  if (!readings.length) return null;
  return (
    <View style={{ gap: 6 }}>
      {readings.map(reading => (
        <View key={reading.text} style={{ gap: 2 }}>
          <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }}>{reading.text}</Text>
          <CopyWords>{reading.text}</CopyWords>
          <Refs refs={reading.refs} palette={palette} />
        </View>
      ))}
    </View>
  );
}

export function SidesHead({ battle, palette }: { battle: Pick<AppBattle, 'kind'>; palette: Palette }) {
  const [ours, theirs] = sideNames(battle);
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text style={{ color: palette.muted, fontSize: 14 }}>{ours}</Text>
      <Text style={{ color: palette.muted, fontSize: 14 }}>{theirs}</Text>
    </View>
  );
}

export function CountRow({ label, ours, theirs, palette }: { label: string; ours?: number; theirs?: number; palette: Palette }) {
  const side = (value: number | undefined) => <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 18, minWidth: 44, textAlign: 'center' }}>{value === undefined ? '—' : num(value)}</Text>;
  return (
    <View style={{ gap: 2 }} accessibilityLabel={`${label}: المسلمون ${ours !== undefined ? num(ours) : 'غير مذكور'}، ${theirs !== undefined ? num(theirs) : 'غير مذكور'}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {side(ours)}
        {ours !== undefined && theirs !== undefined ? <SplitBar first={ours} second={theirs} palette={palette} /> : <View style={{ flex: 1 }} />}
        {side(theirs)}
      </View>
      <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}

function Side({ name, value, unit, color, palette }: { name: string; value?: number; unit: number; color: string; palette: Palette }) {
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ color: value === undefined ? palette.muted : palette.ink, fontSize: 26 }}>{value === undefined ? '—' : num(value)}</Text>
        <Text style={{ color: palette.muted, fontSize: 14 }}>{name}</Text>
      </View>
      {value === undefined
        ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>لم يذكره المصدر</Text>
        : value > 0 ? <UnitDots count={Math.max(1, Math.round(value / unit))} color={color} /> : null}
    </View>
  );
}

export function Counts({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const { muslims, others, muslimsKilled, othersKilled } = battle.counts;
  const rows = [
    { label: 'في الميدان', ours: muslims?.value, theirs: others?.value, names: sideNames(battle) },
    { label: 'القتلى', ours: muslimsKilled?.value, theirs: othersKilled?.value, names: ['استشهد', 'قُتل'] },
  ].filter(row => row.ours !== undefined || row.theirs !== undefined);
  if (!rows.length) return null;
  return (
    <View style={{ gap: 14 }}>
      {rows.map(({ label, ours, theirs, names }) => {
        const unit = unitFor(Math.max(ours ?? 0, theirs ?? 0));
        return (
          <View key={label} style={{ gap: 6 }} accessibilityLabel={`${label}: المسلمون ${ours !== undefined ? num(ours) : 'غير مذكور'}، ${theirs !== undefined ? num(theirs) : 'غير مذكور'}`}>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <Side name={names[0]} value={ours} unit={unit} color={palette.accent} palette={palette} />
              <View style={{ width: 1, backgroundColor: palette.rule, opacity: 0.4 }} />
              <Side name={names[1]} value={theirs} unit={unit} color={palette.rule} palette={palette} />
            </View>
            <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center' }}>{`${label}، كل نقطة ${UNIT_WORDS[unit]}`}</Text>
          </View>
        );
      })}
      <Refs refs={[muslims, others, muslimsKilled, othersKilled].flatMap(value => value?.refs ?? [])} palette={palette} />
      <Readings values={[muslims, others, muslimsKilled, othersKilled]} palette={palette} />
    </View>
  );
}

const DOTS_ROOM = 1000;

function Field({ label, value, unit, color, palette }: { label: string; value?: number; unit: number; color: string; palette: Palette }) {
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12, paddingHorizontal: PROSE_INSET }}>
        {value === undefined ? null : <Text style={{ color: palette.ink, fontSize: 60, lineHeight: 84 }}>{num(value)}</Text>}
        <Text style={{ flexShrink: 1, color: palette.muted, fontSize: 21 }}>{value === undefined ? `${label}: لم يذكره المصدر` : label}</Text>
      </View>
      {value ? <UnitDots count={Math.max(1, Math.round(value / unit))} color={color} /> : null}
    </View>
  );
}

export function CountField({ battle, killed = false, whole = false, palette }: { battle: AppBattle; killed?: boolean; whole?: boolean; palette: Palette }) {
  const { muslims, others, muslimsKilled, othersKilled } = battle.counts;
  const [ours, theirs] = killed ? [muslimsKilled, othersKilled] : [muslims, others];
  if (!ours && !theirs) return null;
  const [, enemy] = sideNames(battle);
  const unit = unitFor(Math.max(ours?.value ?? 0, theirs?.value ?? 0), DOTS_ROOM);
  const about = killed ? 'القتلى' : 'في الميدان';
  const said = (value?: number) => (value === undefined ? 'غير مذكور' : num(value));
  const fields = [
    <Field key="ours" label={killed ? 'استشهد من المسلمين' : 'المسلمون'} value={ours?.value} unit={unit} color={palette.accent} palette={palette} />,
    <Field key="theirs" label={killed ? `قُتل من ${enemy === 'العدو' ? 'العدو' : 'المشركين'}` : enemy} value={theirs?.value} unit={unit} color={palette.rule} palette={palette} />,
  ];
  return (
    <View style={{ gap: 4 }}>
      <View style={{ gap: 26 }} accessibilityLabel={`${about}: المسلمون ${said(ours?.value)}، ${enemy} ${said(theirs?.value)}`}>{killed ? fields.reverse() : fields}</View>
      <View style={{ paddingHorizontal: PROSE_INSET }}>
        <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`كل نقطة ${UNIT_WORDS[unit]}`}</Text>
        <Refs refs={[ours, theirs].flatMap(value => value?.refs ?? [])} palette={palette} />
        {whole ? <Readings values={[ours, theirs]} palette={palette} /> : [ours, theirs].some(value => value?.others?.length) ? <Folded bare credit="الروايات في العدد" palette={palette}><Readings values={[ours, theirs]} palette={palette} /></Folded> : null}
      </View>
    </View>
  );
}

const chipLabel = (person: AppPersonLink) =>
  person.slug === PROPHET_AGENT ? PROPHET_LABEL : person.disputed ? `${personName(person)} (${DOUBT})` : personName(person);

const inRoster = (people: AppPersonLink[], first: string) => bukhariOrder(people, slug => findPerson(slug)?.nasab?.[0], first);

export function People({ people, palette, tints, more = [], roster = false, first = PROPHET_AGENT }: { people: AppPersonLink[]; palette: Palette; roster?: boolean; first?: string;
  tints?: Map<string, string>;
  more?: { name: string; tint: string }[] }) {
  const linked = useLinked();
  const shown = roster ? inRoster(people, first) : people;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP }}>
      {shown.map(person => {
        const tint = tints?.get(person.slug);
        const page = linked && !!findPerson(person.slug);
        return <Chip key={person.slug} label={chipLabel(person)} on={!!tint} lit={!!tint} tint={tint} small grow={roster} palette={palette}
          role={page ? 'button' : 'text'} onPress={page ? () => openPerson(person.slug) : undefined} />;
      })}
      {more.map(one => <Chip key={one.name} label={one.name} on lit tint={one.tint} role="text" small palette={palette} />)}
    </View>
  );
}

export function Names({ people, listed = false, roster = false, first = PROPHET_AGENT, size = 19, palette }: { people: AppPersonLink[]; listed?: boolean; roster?: boolean; first?: string; size?: number; palette: Palette }) {
  const linked = useLinked();
  const shown = roster ? inRoster(people, first) : people;
  return (
    <View style={listed ? { alignItems: 'center' } : { flexDirection: 'row', flexWrap: 'wrap', columnGap: 6 }}>
      {shown.map((person, at) => {
        const page = linked && !!findPerson(person.slug);
        const name = `${chipLabel(person)}${listed || at === shown.length - 1 ? '' : '،'}`;
        return (
          <TapRow key={person.slug} role={page ? 'link' : 'button'} disabled={!page} label={chipLabel(person)} onPress={() => openPerson(person.slug)} style={{ alignItems: 'center' }}>
            <Text style={{ color: palette.ink, fontSize: size, textAlign: listed ? 'center' : 'right' }}>{name}</Text>
          </TapRow>
        );
      })}
    </View>
  );
}
