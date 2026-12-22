import type { ReactNode } from 'react';
import { View } from 'react-native';
import { personWay } from '@/lib/ways';
import ZoomOpen from '@/ui/ZoomOpen';
import type { AppPerson } from '@shared/tarajim';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import TapRow from '@/ui/TapRow';
import type { Palette } from '@/lib/theme';
import { personLine, personName } from '@/lib/tarajim';

type RowsProps = { people: AppPerson[]; palette: Palette; line?: (person: AppPerson) => string };

export function PersonPickRows({ people, palette, line = personLine, onPick }: RowsProps & { onPick: (slug: string) => void }) {
  return <Rows people={people} palette={palette} line={line} role="button" each={(person, row) => <View key={person.slug}>{row(() => onPick(person.slug))}</View>} />;
}

export default function PersonRows({ people, palette, line = personLine }: RowsProps) {
  return <Rows people={people} palette={palette} line={line} role="link" each={(person, row) => <ZoomOpen key={person.slug} way={personWay(person.slug)}>{row}</ZoomOpen>} />;
}

type Row = (open: () => void) => ReactNode;

function Rows({ people, palette, line, role, each }: Required<RowsProps> & { role: 'button' | 'link'; each: (person: AppPerson, row: Row) => ReactNode }) {
  return (
    <Card uncapped="later" palette={palette} pad={[0, 14]}>
      {people.map((person, i) => {
        const muted = line(person);
        const row: Row = open => (
          <TapRow role={role} label={personName(person)} onPress={open}
            style={{ alignItems: 'center', gap: 8, minHeight: 50, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: palette.glassEdge }}>
            <Text style={{ flex: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{personName(person)}</Text>
            {muted ? <View style={{ flexShrink: 1, maxWidth: '50%' }}><Text style={{ color: palette.muted, fontSize: 14, textAlign: 'left' }}>{muted}</Text></View> : null}
          </TapRow>
        );
        return each(person, row);
      })}
    </Card>
  );
}
