import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { groupName, insideGroup, PICTURED_GROUPS } from '@shared/tarajimGroups';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { HalfDoors } from '@/ui/SectionDoors';
import Empty from '@/ui/Empty';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { PAGE_GUTTER } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { byVolume, PROPHET, searchPeople } from '@/lib/tarajim';
import PersonRows from '@/components/tarajim/PersonRows';
import { GuideDot } from '@/components/HubGuide';
import PeoplePicture from '@/components/tarajim/PeoplePicture';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { useMoreOnScroll } from '@/lib/hooks/useMoreOnScroll';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { SECTION_LINE } from '@/lib/sectionLines';

const GROUP: Record<string, { label?: string; line: string; picture: number }> = {
  'the-ten-promised-paradise': { label: 'العشرة المبشرون', line: 'بشّرهم النبي ﷺ بالجنة', picture: require('../../assets/doors/the_ten.webp') },
  'mother-of-believers': { line: 'زوجات النبي ﷺ', picture: require('../../assets/doors/mothers.webp') },
  'daughter-of-prophet': { line: 'زينب ورقية وأم كلثوم وفاطمة', picture: require('../../assets/doors/daughters.webp') },
  'al-sabiqoon': { line: 'أوائل من أسلم', picture: require('../../assets/doors/sabiqun.webp') },
  naqib: { line: 'اختارهم الأنصار في بيعة العقبة', picture: require('../../assets/doors/naqibs.webp') },
};
const CARDS: readonly { key?: string; label: string; picture: number }[] = [
  { label: 'الكل', picture: require('../../assets/doors/people.webp') },
  ...PICTURED_GROUPS.map(({ key, name }) => ({ key, label: GROUP[key].label ?? name, picture: GROUP[key].picture })),
];

export default function PeopleScreen() {
  const { palette, onScroll, atHead } = usePicturePage('people');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const params = useLocalSearchParams<{ title?: string; asked?: string }>();
  const [title, setTitle] = useState<string | undefined>(params.title);
  useAdjustOn([params.title, params.asked], () => { if (params.title) setTitle(params.title); });
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [query, setQuery] = useState('');
  const found = useMemo(() => searchPeople(query, title), [query, title]);
  const more = useMoreOnScroll(found.length, `${title}|${query}`);
  const group = params.title ? groupName(params.title) : undefined;
  const headed = !group && !query.trim();
  const all = useMemo(() => (group || query.trim() ? [{ heading: '', people: found }] : byVolume(found)), [group, query, found]);
  const parts = all.map((part, i) => {
    const before = all.slice(0, i).reduce((sum, each) => sum + each.people.length, 0);
    return { ...part, people: part.people.slice(0, Math.max(0, more.shown - before)) };
  }).filter(part => part.people.length > 0);
  const pointed = parts.findIndex(part => part.people.some(({ slug }) => slug !== PROPHET));
  return (
    <PicturePage palette={palette} atHead={headed && atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: group ? `ابحث في ${insideGroup(group)}` : title ? `ابحث في ${insideGroup(groupName(title) ?? '')}` : 'ابحث في التراجم', label: 'ابحث في التراجم' }} />
      <ScrollView ref={scroll} onLayout={more.onLayout} onContentSizeChange={more.onContentSizeChange} onScroll={event => { onScroll(event); more.onScroll(event); }} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: PAGE_GUTTER, paddingTop: headed ? 0 : topSpace + PAGE_GUTTER, paddingBottom: bottom, gap: 10 }}>
        {headed ? <PageHead art="people" title="كل التراجم" line={SECTION_LINE.people} palette={palette} /> : null}
        {group && !query.trim() ? <View style={{ aspectRatio: PICTURE_SHAPE, marginHorizontal: -PAGE_GUTTER, marginTop: -PAGE_GUTTER }}><PeoplePicture of={title!} /></View> : null}
        {group ? <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>{group}</Text> : null}
        {!group && !query.trim() ? <HalfDoors across={2} links={CARDS.map(({ key, label, picture }) => ({ label, picture, chosen: title === key, open: () => setTitle(title === key ? undefined : key) }))} /> : null}
        {!group && title && GROUP[title] && !query.trim() ? <Text style={{ color: palette.muted, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>{GROUP[title].line}</Text> : null}
        {parts.length === 0 && <Empty text="لا أحد بهذا الاسم في التراجم المضافة بعد" palette={palette} />}
        {parts.map((part, i) => (
          <View key={part.heading} style={{ gap: 6 }}>
            {part.heading ? <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, textAlign: 'right', marginTop: 6 }}>{part.heading}</Text> : null}
            <PersonRows people={part.people} group={title} among={{ title, find: query.trim() }} point={i === pointed && <GuideDot step="person" scroll={scroll} />} palette={palette} />
          </View>
        ))}
      </ScrollView>
    </PicturePage>
  );
}
