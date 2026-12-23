import { View } from 'react-native';
import type { AppPerson } from '@shared/tarajim';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import TapRow from '@/ui/TapRow';
import type { Palette } from '@/lib/theme';
import { personLine, personName } from '@/lib/tarajim';

export default function PersonPickRows({ people, palette, line = personLine, onPick }: { people: AppPerson[]; palette: Palette; line?: (person: AppPerson) => string; onPick: (slug: string) => void }) {
  return (
    <Card uncapped="later" palette={palette} pad={[0, 14]}>
      {people.map((person, i) => {
        const muted = line(person);
        return (
          <TapRow key={person.slug} role="button" onPress={() => onPick(person.slug)}
            style={{ alignItems: 'center', gap: 8, minHeight: 50, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: palette.glassEdge }}>
            <Text style={{ flex: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{personName(person)}</Text>
            {muted ? <View style={{ flexShrink: 1, maxWidth: '50%' }}><Text style={{ color: palette.muted, fontSize: 14, textAlign: 'left' }}>{muted}</Text></View> : null}
          </TapRow>
        );
      })}
    </Card>
  );
}
