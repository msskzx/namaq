import { ScrollView, View } from 'react-native';
import { meetSuggestions, type MeetSuggestion } from '@shared/peopleCards';
import { groupWord, tieWord } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import Chip from '@/ui/Chip';
import { findPerson, tiesGraph, ofName, allPeople, personName } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { HoldTabSwipe } from '@/ui/TabSwipe';

function kindWord(slug: string, kind: MeetSuggestion['kind'], group: MeetSuggestion[]) {
  const sex = tiesGraph().nodes.get(slug)?.sex;
  if (kind === 'accompanied') return tieWord(kind, tiesGraph().nodes.get(group[0].to)?.sex, sex);
  return groupWord(kind, sex, group.length, group.map(each => each.step.kin));
}

export default function NasabSuggestions({ drawn, palette, onPick }: { drawn: string[]; palette: Palette; onPick: (slugs: [string, string]) => void }) {
  const rows = drawn.map(slug => {
    const offered = meetSuggestions(allPeople(), tiesGraph(), slug, drawn);
    const kinds = [...new Set(offered.map(each => each.kind))];
    return { slug, groups: kinds.map(kind => ({ kind, people: offered.filter(each => each.kind === kind) })) };
  }).filter(row => row.groups.length > 0);
  if (rows.length === 0) return null;
  return (
    <View style={{ gap: 14 }}>
      {rows.map(({ slug, groups }) => (
        <View key={slug} style={{ gap: 8 }}>
          <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right' }}>صلات {personName(findPerson(slug)!)}</Text>
          {groups.map(({ kind, people }) => (
            <View key={kind} style={{ gap: 2 }}>
              <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{kindWord(slug, kind, people)}</Text>
              <HoldTabSwipe>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                  {people.map(each => (
                    <Chip soft key={each.to} label={personName(findPerson(each.to)!)} on={false} palette={palette}
                      accessibilityLabel={`ارسم نسب ${ofName(findPerson(slug)!)} و${ofName(findPerson(each.to)!)}`} onPress={() => onPick([slug, each.to])} />
                  ))}
                </ScrollView>
              </HoldTabSwipe>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
