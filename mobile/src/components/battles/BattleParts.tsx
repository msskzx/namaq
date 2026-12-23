import { PROPHET_AGENT, PROPHET_LABEL } from '@shared/hadith';
import { View } from 'react-native';
import { openPerson } from '@/lib/ways';
import { findPerson, personName } from '@/lib/tarajim';
import { UNIT_WORDS, sideNames, unitFor, type AppBattle, type AppCite, type AppCited, type AppPersonLink } from '@shared/battles/battle';
import { num } from '@shared/quran/arabicNumber';
import { bukhariOrder } from '@shared/battles/roster';
import { Text } from '@/ui/Text';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import Reference from '@/ui/Reference';
import { sourcesOf } from '@/ui/SourceLine';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import SplitBar from '@/ui/SplitBar';
import UnitDots from '@/ui/UnitDots';
import type { Palette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';
import { DOUBT } from '@/components/TiesChain';

export { battleLine } from '@shared/battles/battle';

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
            <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center' }}>{`${label} · كل نقطة ${UNIT_WORDS[unit]}`}</Text>
          </View>
        );
      })}
      <Refs refs={[muslims, others, muslimsKilled, othersKilled].flatMap(value => value?.refs ?? [])} palette={palette} />
      <Readings values={[muslims, others, muslimsKilled, othersKilled]} palette={palette} />
    </View>
  );
}

const chipLabel = (person: AppPersonLink) =>
  person.slug === PROPHET_AGENT ? PROPHET_LABEL : person.disputed ? `${personName(person)} (${DOUBT})` : personName(person);

export function People({ people, palette, tints, more = [], roster = false, first = PROPHET_AGENT }: { people: AppPersonLink[]; palette: Palette; roster?: boolean; first?: string;
  tints?: Map<string, string>;
  more?: { name: string; tint: string }[] }) {
  const linked = useLinked();
  const shown = roster ? bukhariOrder(people, slug => findPerson(slug)?.nasab?.[0], first) : people;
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
