import { View } from 'react-native';
import type { AppPerson } from '@shared/tarajim';
import { personSeal } from '@shared/titleSeals';
import { useLinked } from '@/lib/linksOff';
import { washOf } from '@/lib/palette';
import { PROPHET, inDispute, pageTitle, type Among } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { personWay } from '@/lib/ways';
import Card from '@/ui/Card';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import TitleSeal from '@/ui/TitleSeal';
import ZoomOpen from '@/ui/ZoomOpen';

type Shown = { person: AppPerson; group?: string; among: Among; onPick?: () => void; palette: Palette };

const ROW = { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12 } as const;

function PersonRow({ person, group, among, onPick, parted, palette }: Shown & { parted: boolean }) {
  const linked = useLinked();
  const first = person.slug === PROPHET;
  const { seal, line } = personSeal(person, group);
  const name = pageTitle(person);
  const under = [line, group && inDispute(person, group) ? 'على خلاف' : ''].filter(Boolean).join('، ');
  const said = [name, first ? '' : seal.said, under].filter(Boolean).join('، ');
  const words = <>
    <Text style={{ color: palette.ink, fontSize: first ? 22 : 19, textAlign: 'right' }}>{name}</Text>
    {under ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{under}</Text> : null}
  </>;
  const face = (open?: () => void) => {
    const press = open && (() => { onPick?.(); open(); });
    if (first) return (
      <Card tile palette={palette} pad={[8, 10]} onPress={press} accessibilityRole={press && 'link'} accessibilityLabel={said} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <TitleSeal written={seal.written} size={80} palette={palette} />
        <View style={{ flex: 1 }}>{words}</View>
      </Card>
    );
    const row = <>
      <TitleSeal written={seal.written} palette={palette} />
      <View style={{ flex: 1, alignSelf: 'stretch', justifyContent: 'center', paddingVertical: 10, borderTopWidth: 1, borderColor: parted ? washOf(palette, 'rule') : 'transparent' }}>{words}</View>
    </>;
    return press ? <TapRow role="link" label={said} onPress={press} style={ROW}>{row}</TapRow> : <View accessible accessibilityLabel={said} style={ROW}>{row}</View>;
  };
  return linked ? <ZoomOpen way={personWay(person.slug, among)}>{face}</ZoomOpen> : face();
}

export default function PersonRows({ people, among = { people: people.map(({ slug }) => slug).join(',') }, point, ...shown }: Omit<Shown, 'person' | 'among'> & { people: readonly AppPerson[]; among?: Among; point?: React.ReactNode }) {
  const pointed = people.findIndex(({ slug }) => slug !== PROPHET);
  return (
    <View>
      {people.map((person, i) => (
        <View key={person.slug}>
          <PersonRow person={person} among={among} parted={i > 0 && people[i - 1].slug !== PROPHET} {...shown} />
          {i === pointed && point}
        </View>
      ))}
    </View>
  );
}
