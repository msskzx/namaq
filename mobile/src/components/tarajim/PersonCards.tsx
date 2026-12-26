import { Image, View } from 'react-native';
import type { AppPerson } from '@shared/tarajim';
import { personSeal } from '@shared/titleSeals';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import TitleSeal from '@/ui/TitleSeal';
import ZoomOpen from '@/ui/ZoomOpen';
import { Tap } from '@/ui/Tap';
import { usePageWidth } from '@/ui/column';
import { SEAL_ON_RAIN } from '@/lib/palette';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';
import { personWay } from '@/lib/ways';
import { PROPHET, findPerson, inDispute, pageTitle } from '@/lib/tarajim';

const CELL = { width: '48.5%' } as const;
const WHOLE_ROW = { width: '100%' } as const;

export function PersonCard({ person, group, onPick, palette }: { person: AppPerson; group?: string; onPick?: () => void; palette: Palette }) {
  const { seal, line } = personSeal(person, group);
  const name = pageTitle(person);
  const under = [line, group && inDispute(person, group) ? 'على خلاف' : ''].filter(Boolean).join('، ');
  const first = person.slug === PROPHET;
  const linked = useLinked();
  const card = (open?: () => void) => (
    <Card tile palette={palette} pad={[8, 10]} onPress={open && (() => { onPick?.(); open(); })} accessibilityRole={open && 'link'} accessibilityLabel={[name, first ? '' : seal.said, under].filter(Boolean).join('، ')}
      style={{ flexGrow: 1, minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: first ? 14 : 8 }}>
      <TitleSeal written={seal.written} size={first ? 80 : undefined} palette={palette} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: palette.ink, fontSize: first ? 22 : 17, textAlign: 'right' }}>{name}</Text>
        {under ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{under}</Text> : null}
      </View>
    </Card>
  );
  return (
    <View style={first ? WHOLE_ROW : CELL}>
      {linked ? <ZoomOpen way={personWay(person.slug)} fill>{card}</ZoomOpen> : card()}
    </View>
  );
}

const RAIN = require('../../../assets/tarajim/prophet.webp');
const RAIN_SHAPE = 25 / 14;
const TALLEST = 360;
const SEAL_SHARE = 0.62;

export function ProphetCard({ palette }: { palette: Palette }) {
  const width = usePageWidth();
  const height = Math.round(Math.min(width / RAIN_SHAPE, TALLEST));
  const person = findPerson(PROPHET)!;
  const { seal, line } = personSeal(person);
  const name = pageTitle(person);
  return (
    <ZoomOpen way={personWay(PROPHET)}>{open => (
      <Tap onPress={open} accessibilityRole="link" accessibilityLabel={`${name}، ${line}`} style={({ pressed }) => ({ marginHorizontal: -PAGE_GUTTER, height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity: pressed ? 0.7 : 1 })}>
        <Image source={RAIN} resizeMode="cover" fadeDuration={0} accessible={false} style={{ position: 'absolute', width: '100%', height: '100%' }} />
        <View style={{ borderRadius: height, backgroundColor: SEAL_ON_RAIN.ground }}><TitleSeal written={seal.written} size={Math.round(height * SEAL_SHARE)} palette={{ ...palette, amber: SEAL_ON_RAIN.ink }} /></View>
      </Tap>
    )}</ZoomOpen>
  );
}

export default function PersonCards({ people, group, onPick, palette }: { people: readonly AppPerson[]; group?: string; onPick?: () => void; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
      {people.map(person => <PersonCard key={person.slug} person={person} group={group} onPick={onPick} palette={palette} />)}
    </View>
  );
}
