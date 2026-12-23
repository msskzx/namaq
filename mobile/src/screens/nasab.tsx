import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Plus } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, tiesGraph, personName, PROPHET } from '@/lib/tarajim';
import { NasabTree } from '@/components/NasabTree';
import PersonPickerSheet from '@/components/PersonPickerSheet';
import NasabSuggestions from '@/components/NasabSuggestions';
import TieLine from '@/components/TieLine';
import { meetTies, stepSources } from '@shared/peopleCards';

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
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const pair = picked.length === 2;
  const ties = pair ? meetTies(tiesGraph(), picked[0], picked[1]) : [];
  const swap = (slugs: [string, string]) => { setPicked(slugs); scroll.current?.scrollTo({ y: 0, animated: true }); };
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 16 }}>
        <PageTitle text="النسب" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: CHIP_ROW_GAP }}>
          {picked.map(s => (
            <Chip key={s} label={personName(findPerson(s)!)} on palette={palette}
              onClear={picked.length > 1 ? () => setPicked(picked.filter(p => p !== s)) : undefined} />
          ))}
          <Chip Icon={Plus} label="أضف" on={false} small palette={palette} onPress={() => setAdding(true)} />
        </View>
        <TieLine ties={ties} palette={palette} />
        <NasabTree lit slugs={picked} palette={palette} credit={stepSources(ties)} />
        <NasabSuggestions drawn={picked} palette={palette} onPick={swap} />
      </ScrollView>
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={slug => setPicked([...picked, slug])} palette={palette} />
    </View>
  );
}
