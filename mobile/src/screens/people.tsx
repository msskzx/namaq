import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { groupName, insideGroup } from '@shared/tarajimGroups';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Chip from '@/ui/Chip';
import Empty from '@/ui/Empty';
import { PAGE_GUTTER, usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { byVolume, heldGroups, searchPeople, titleFilters } from '@/lib/tarajim';
import PersonCards from '@/components/tarajim/PersonCards';
import PeoplePicture from '@/components/tarajim/PeoplePicture';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { useMoreOnScroll } from '@/lib/hooks/useMoreOnScroll';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';

export default function PeopleScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const params = useLocalSearchParams<{ title?: string; asked?: string }>();
  const [title, setTitle] = useState<string | undefined>(params.title);
  useAdjustOn([params.title, params.asked], () => { if (params.title) setTitle(params.title); });
  const [query, setQuery] = useState('');
  const groups = useMemo(() => {
    const held = heldGroups();
    return [...held, ...titleFilters().filter(filter => !held.some(group => group.key === filter.key))];
  }, []);
  const found = useMemo(() => searchPeople(query, title), [query, title]);
  const more = useMoreOnScroll(found.length, `${title}|${query}`);
  const group = params.title ? groupName(params.title) : undefined;
  const all = useMemo(() => (group ? [{ heading: '', people: found }] : byVolume(found)), [group, found]);
  const parts = all.map((part, i) => {
    const before = all.slice(0, i).reduce((sum, each) => sum + each.people.length, 0);
    return { ...part, people: part.people.slice(0, Math.max(0, more.shown - before)) };
  }).filter(part => part.people.length > 0);
  const heading = (title && (groupName(title) ?? groups.find(group => group.key === title)?.name)) || 'كل التراجم';
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: group ? `ابحث في ${insideGroup(group)}` : title ? 'ابحث في هذه المجموعة' : 'ابحث في التراجم', label: 'ابحث في التراجم' }} />
      <ScrollView onScroll={event => { onScroll(event); more.onScroll(event); }} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: PAGE_GUTTER, paddingTop: topSpace + PAGE_GUTTER, paddingBottom: bottom, gap: 10 }}>
        {group && !query.trim() ? <View style={{ aspectRatio: PICTURE_SHAPE, marginHorizontal: -PAGE_GUTTER, marginTop: -PAGE_GUTTER }}><PeoplePicture of={title!} /></View> : null}
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>{heading}</Text>
        {!group && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Chip label="الكل" on={!title} onPress={() => setTitle(undefined)} palette={palette} />
          {groups.map(group => (
            <Chip key={group.key} label={group.name} on={title === group.key} onPress={() => setTitle(title === group.key ? undefined : group.key)} palette={palette} />
          ))}
        </ScrollView>}
        {parts.length === 0 && <Empty text="لا أحد بهذا الاسم في التراجم المضافة بعد" palette={palette} />}
        {parts.map(part => (
          <View key={part.heading} style={{ gap: 6 }}>
            {part.heading ? <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, textAlign: 'right', marginTop: 6 }}>{part.heading}</Text> : null}
            <PersonCards people={part.people} group={title} palette={palette} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
