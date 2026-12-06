import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Plus } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import Chip from '@/ui/Chip';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, personName, PROPHET } from '@/lib/tarajim';
import { NasabTree } from '@/components/NasabTree';
import PersonPickerSheet from '@/components/PersonPickerSheet';

const FIRST_SHOWN = [PROPHET, 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab'];

export default function NasabScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const { slug = '', pick } = useLocalSearchParams<{ slug?: string; pick?: string }>();
  const [picked, setPicked] = useState(() => {
    const given = slug.split(',').filter(s => findPerson(s));
    return given.length ? given : FIRST_SHOWN;
  });
  const [adding, setAdding] = useState(!!pick);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 16 }}>
        <PageTitle text="النسب" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {picked.map(s => (
            <Chip key={s} label={personName(findPerson(s)!)} on palette={palette}
              onClear={picked.length > 1 ? () => setPicked(picked.filter(p => p !== s)) : undefined} />
          ))}
          <Chip Icon={Plus} label="أضف" on={false} small palette={palette} onPress={() => setAdding(true)} />
        </View>
        <NasabTree slugs={picked} palette={palette} />
      </ScrollView>
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={slug => setPicked([...picked, slug])} palette={palette} />
    </View>
  );
}
