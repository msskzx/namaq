import { View } from 'react-native';
import { openPerson } from '@/lib/ways';
import type { AppPerson } from '@shared/tarajim';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import TapRow from '@/ui/TapRow';
import type { Palette } from '@/lib/theme';
import { personLine, personName } from '@/lib/tarajim';

type RowsProps = { people: AppPerson[]; palette: Palette; line?: (person: AppPerson) => string };

export function PersonPickRows({ people, palette, line = personLine, onPick }: RowsProps & { onPick: (slug: string) => void }) {
  return <Rows people={people} palette={palette} line={line} role="button" onRow={onPick} />;
}

export default function PersonRows({ people, palette, line = personLine }: RowsProps) {
  return <Rows people={people} palette={palette} line={line} role="link" onRow={slug => openPerson(slug)} />;
}

function Rows({ people, palette, line, role, onRow }: Required<RowsProps> & { role: 'button' | 'link'; onRow: (slug: string) => void }) {
  return (
    <Card palette={palette} pad={[0, 14]}>
      {people.map((person, i) => {
        const muted = line(person);
        return (
          <TapRow key={person.slug} role={role} label={personName(person)} onPress={() => onRow(person.slug)}
            style={{ alignItems: 'center', gap: 8, minHeight: 50, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: palette.glassEdge }}>
            <Text style={{ flex: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{personName(person)}</Text>
            {muted ? <View style={{ flexShrink: 1, maxWidth: '50%' }}><Text style={{ color: palette.muted, fontSize: 14, textAlign: 'left' }}>{muted}</Text></View> : null}
          </TapRow>
        );
      })}
    </Card>
  );
}
