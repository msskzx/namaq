import { ScrollView, View } from 'react-native';
import { meetSuggestions, type MeetSuggestion } from '@shared/peopleCards';
import { groupName, tieWord } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import Chip from '@/ui/Chip';
import { findPerson, tiesGraph, ofName, allPeople, personName, PROPHET } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { HoldTabSwipe } from '@/ui/TabSwipe';

function kindWord(slug: string, kind: MeetSuggestion['kind'], group: MeetSuggestion[]) {
  if (kind === 'accompanied') return tieWord(kind, tiesGraph().nodes.get(group[0].to)?.sex, tiesGraph().nodes.get(slug)?.sex);
  return groupName(tiesGraph(), group.map(each => each.step));
}

function prophetApart(kind: MeetSuggestion['kind'], people: MeetSuggestion[]): { kind: MeetSuggestion['kind']; people: MeetSuggestion[] }[] {
  if (kind === 'accompanied') return [{ kind, people }];
  return [people.filter(each => each.to === PROPHET), people.filter(each => each.to !== PROPHET)]
    .filter(part => part.length > 0).map(part => ({ kind, people: part }));
}

export default function NasabSuggestions({ drawn, palette, onPick }: { drawn: string[]; palette: Palette; onPick: (slugs: [string, string]) => void }) {
  const rows = drawn.map(slug => {
    const offered = meetSuggestions(allPeople(), tiesGraph(), slug, drawn);
    const kinds = [...new Set(offered.map(each => each.kind))];
    return { slug, groups: kinds.flatMap(kind => prophetApart(kind, offered.filter(each => each.kind === kind))) };
  }).filter(row => row.groups.length > 0);
  if (rows.length === 0) return null;
  return (
    <View style={{ gap: 14 }}>
      {rows.map(({ slug, groups }) => (
        <View key={slug} style={{ gap: 8 }}>
          <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right' }}>صلات {personName(findPerson(slug)!)}</Text>
          {groups.map(({ kind, people }) => (
            <View key={`${kind}:${people[0].to}`} style={{ gap: 2 }}>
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
