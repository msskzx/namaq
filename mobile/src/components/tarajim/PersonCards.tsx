import { Image, useWindowDimensions, View } from 'react-native';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import type { AppPerson } from '@shared/tarajim';
import { personSeal } from '@shared/titleSeals';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import TitleSeal from '@/ui/TitleSeal';
import ZoomOpen from '@/ui/ZoomOpen';
import type { Palette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';
import { personWay } from '@/lib/ways';
import { PROPHET, findPerson, inDispute, pageTitle } from '@/lib/tarajim';
import { isTablet } from '@/ui/column';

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
const PHONE_PICTURE_SHAPE = 2.7;

export function ProphetCard({ palette }: { palette: Palette }) {
  const { width, height } = useWindowDimensions();
  const beside = isTablet(width, height);
  const person = findPerson(PROPHET)!;
  const { seal, line } = personSeal(person);
  const name = pageTitle(person);
  return (
    <ZoomOpen way={personWay(PROPHET)}>{open => (
      <Card tile palette={palette} pad={0} clip onPress={open} accessibilityRole="link" accessibilityLabel={`${name}، ${line}`} style={{ flexDirection: beside ? 'row' : 'column-reverse' }}>
        <View style={{ flex: beside ? 1 : undefined, flexDirection: 'row', alignItems: 'center', gap: 14, padding: beside ? 20 : 12 }}>
          <TitleSeal written={seal.written} size={beside ? 96 : 80} palette={palette} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontSize: 22, textAlign: 'right' }}>{name}</Text>
            <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text>
          </View>
        </View>
        <View style={{ width: beside ? '50%' : '100%', aspectRatio: beside ? PICTURE_SHAPE : PHONE_PICTURE_SHAPE }}>
          <Image source={RAIN} resizeMode="cover" fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} />
        </View>
      </Card>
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
