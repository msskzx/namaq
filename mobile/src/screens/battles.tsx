import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { atlasStops, rulerMarks, stopBattles, type AtlasStop } from '@shared/battles/atlas';
import { searchBattles } from '@shared/battles/battle';
import { BATTLES } from '@shared/history';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { PAGE_GUTTER } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { GuideDot } from '@/components/HubGuide';
import BattleRow from '@/components/battles/BattleRow';
import YearRuler, { stopTitle } from '@/components/battles/YearRuler';
import { SECTION_LINE } from '@/lib/sectionLines';

const STOPS = atlasStops(BATTLES);
const MARKS = rulerMarks(STOPS);

export default function BattlesScreen() {
  const { palette, onScroll, atHead } = usePicturePage('battles');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const params = useLocalSearchParams<{ year?: string; asked?: string }>();
  const [query, setQuery] = useState('');
  const [stop, setStop] = useState<AtlasStop>('all');
  useAdjustOn([params.year, params.asked], () => { setQuery(''); setStop(STOPS.find(each => String(each) === params.year) ?? 'all'); });
  const searching = query.trim() !== '';
  const found = useMemo(() => searchBattles(BATTLES, query), [query]);
  const years = STOPS.filter(each => each !== 'all' && (stop === 'all' || each === stop));
  return (
    <PicturePage palette={palette} atHead={!searching && atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الغزوات والمعارك', label: 'ابحث في الغزوات والمعارك' }} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        contentContainerStyle={{ padding: PAGE_GUTTER, paddingTop: searching ? topSpace + PAGE_GUTTER : 0, paddingBottom: bottom, gap: 12 }}>
        {searching ? (
          found.length > 0
            ? <View style={{ gap: 6 }}>{found.map(battle => <BattleRow key={battle.slug} battle={battle} palette={palette} />)}</View>
            : <Empty text="لا غزوة ولا معركة بهذا الاسم" palette={palette} />
        ) : (
          <>
            <PageHead art="battles" title="الغزوات والمعارك" line={SECTION_LINE.battles} palette={palette} />
            <YearRuler marks={MARKS} picked={stop} onPick={setStop} palette={palette} />
            {years.map((year, i) => (
              <View key={String(year)} style={{ gap: 2 }}>
                <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 20, textAlign: 'right', paddingTop: 8, paddingBottom: 4 }}>{stopTitle(year)}</Text>
                {stopBattles(BATTLES, year).map((battle, k) => (
                  <View key={battle.slug}>
                    <BattleRow battle={battle} grouped palette={palette} />
                    {i === 0 && k === 0 && <GuideDot step="battle" />}
                  </View>
                ))}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </PicturePage>
  );
}
