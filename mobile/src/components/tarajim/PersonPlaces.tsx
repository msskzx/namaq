import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { leadName, type LonLat } from '@shared/battles/map';
import { placeSources } from '@shared/drawingCards';
import { lifeSources, type LifeItem } from '@shared/events/lifeTimeline';
import { placeOf, placeTies } from '@shared/history';
import { HER_PLACES, PERSON_AT, placesOfPerson } from '@shared/placeTies';
import { citeSource, type QuizSource } from '@shared/quiz/sources';
import { factSources, type AppPerson } from '@shared/tarajim';
import { HoldPagerWhileTouched } from '@/ui/Pager';
import Chip from '@/ui/Chip';
import { Text } from '@/ui/Text';
import { battleOf } from '@/lib/battles';
import { useLinked } from '@/lib/linksOff';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { openBattle, openPlace } from '@/lib/ways';
import BattleMap from '@/components/battles/BattleMap';
import { mapCities } from '@/components/battles/MapMarks';

export type PlacesOfPerson = ReturnType<typeof personPlaces>;

export function personPlaces(person: AppPerson, life: LifeItem[]) {
  const slugs = [...person.battles.map(link => link.slug), ...life.flatMap(item => (item.open?.to === 'battle' ? [item.open.slug] : []))];
  const fought = [...new Set(slugs)].flatMap(slug => battleOf(slug) ?? []).filter(battle => battle.place)
    .sort((a, b) => (a.year?.value ?? Infinity) - (b.year?.value ?? Infinity));
  return { fought, lived: placesOfPerson(placeTies(), person.slug) };
}

export const personPlacesSources = ({ fought, lived }: PlacesOfPerson, person: AppPerson, life: LifeItem[]): QuizSource[] => [
  ...lived.flatMap(({ rows }) => rows.flatMap(row => row.refs.map(citeSource))),
  ...factSources(person.battles.filter(link => fought.some(battle => battle.slug === link.slug)), true),
  ...lifeSources(life.filter(item => fought.some(battle => battle.slug === item.open?.slug))),
  ...placeSources(fought),
];

export function pinsOf({ fought, lived }: PlacesOfPerson) {
  const all = [...fought.map(battle => battle.place!), ...lived.flatMap(({ rows }) => rows.map(row => placeOf(row.place)!))];
  return [...new Map(all.flatMap(({ name, at }) => (at ? [[name, { name, at }] as const] : []))).values()];
}

export function pickedPlaces({ fought, lived }: PlacesOfPerson, picked: string): PlacesOfPerson {
  const told = lived.find(({ kind }) => kind === picked);
  return { fought: told ? [] : fought, lived: told ? [told] : picked === 'battles' ? [] : lived };
}

const namesOf = ({ lived }: PlacesOfPerson) => [...new Set(lived.flatMap(({ rows }) => rows.map(({ place }) => placeOf(place)!.name)))];

export const placeNamesOf = (shown: PlacesOfPerson) => new Set([...namesOf(shown), ...shown.fought.map(battle => battle.place!.name)]);

export function openPin(shown: PlacesOfPerson, pin: string[]) {
  const pinned = leadName(pin, mapCities());
  const battle = !namesOf(shown).includes(pinned) && shown.fought.find(each => each.place!.name === pinned);
  if (battle) openBattle(battle.slug); else openPlace(pinned);
}

const kindsOf = ({ fought, lived }: PlacesOfPerson, f: boolean) => [
  { key: 'all', label: 'الكل' },
  ...lived.map(({ kind }) => ({ key: kind as string, label: (f ? HER_PLACES : PERSON_AT)[kind] })),
  ...(fought.length > 0 ? [{ key: 'battles', label: 'الغزوات والمعارك' }] : []),
];

const ROW = { gap: 8, paddingVertical: 10, paddingHorizontal: PAGE_GUTTER, alignItems: 'center' } as const;

export function KindChips({ places, f, picked, onPick, palette }: { places: PlacesOfPerson; f: boolean; picked: string; onPick: (kind: string) => void; palette: Palette }) {
  if (!places.lived.length) return null;
  return (
    <HoldPagerWhileTouched><ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="radiogroup" accessibilityLabel="ما يظهر من الأماكن" contentContainerStyle={ROW}>
      {kindsOf(places, f).map(({ key, label }) => <Chip key={key} solid role="radio" label={label} on={key === picked} small palette={palette} onPress={() => onPick(key)} />)}
    </ScrollView></HoldPagerWhileTouched>
  );
}

function PlaceNames({ places, picked, linked, palette }: { places: PlacesOfPerson; picked: string; linked: boolean; palette: Palette }) {
  const shown = pickedPlaces(places, picked);
  const told = places.lived.find(({ kind }) => kind === picked);
  const doubted = new Set(told && !told.disputed ? told.rows.filter(row => row.disputed).map(row => placeOf(row.place)!.name) : []);
  return <>
    {told?.disputed && <Chip role="text" label="على خلاف" on={false} small solid muted palette={palette} />}
    {namesOf(shown).map(name => (
      <Chip key={name} solid label={doubted.has(name) ? `${name} (على خلاف)` : name} on={false} small palette={palette} onPress={linked ? () => openPlace(name) : undefined} />
    ))}
    {shown.fought.map(battle => <Chip key={battle.slug} solid label={battle.name} on={false} small palette={palette} onPress={linked ? () => openBattle(battle.slug) : undefined} />)}
  </>;
}

export const NameRow = ({ places, picked, palette }: { places: PlacesOfPerson; picked: string; palette: Palette }) => (
  <HoldPagerWhileTouched><ScrollView key={picked} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={ROW}>
    <PlaceNames places={places} picked={picked} linked palette={palette} />
  </ScrollView></HoldPagerWhileTouched>
);

export default function PersonPlaces({ places, f, linked: asked, picked, onPick, onMap, palette }: {
  places: PlacesOfPerson; f: boolean; linked: boolean; picked: string; onPick: (kind: string) => void; onMap: () => void; palette: Palette;
}) {
  const linked = useLinked(asked);
  const shown = pickedPlaces(places, picked);
  const all = pinsOf(places);
  const map = all.length > 0 && (
    <BattleMap places={pinsOf(shown)} frame={roomAround(all.map(({ at }) => at))} palette={palette} onPin={linked ? pin => openPin(shown, pin) : undefined}
      open={linked ? { onPress: onMap, label: f ? 'افتح خريطة أماكنها' : 'افتح خريطة أماكنه' } : undefined} />
  );
  const over = (edge: { top: number } | { bottom: number }, row: ReactNode) => <View style={map ? { position: 'absolute', left: 0, right: 0, ...edge } : undefined}>{row}</View>;
  if (!linked) return (
    <View>
      {map}
      <View style={{ ...ROW, flexDirection: 'row', flexWrap: 'wrap' }}>
        {picked !== 'all' && <Text style={{ color: palette.muted, fontSize: 14 }}>{kindsOf(places, f).find(({ key }) => key === picked)?.label}</Text>}
        <PlaceNames places={places} picked={picked} linked={false} palette={palette} />
      </View>
    </View>
  );
  return (
    <View>
      {map}
      {over({ top: 0 }, <KindChips places={places} f={f} picked={picked} onPick={onPick} palette={palette} />)}
      {over({ bottom: 0 }, <NameRow places={places} picked={picked} palette={palette} />)}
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
