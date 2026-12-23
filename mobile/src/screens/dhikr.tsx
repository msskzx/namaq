import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ADHKAR_OCCASIONS, adhkarFor, dhikrTarget, type AdhkarOccasion, type Dhikr } from '@shared/adhkar';
import { ADHKAR_TITLES } from '@shared/adhkarCite';
import { saidCount, saidDone, saidKey } from '@shared/adhkarCount';
import { num } from '@shared/quran/arabicNumber';
import TopBar from '@/ui/TopBar';
import UnderBar, { useUnderBarSpace } from '@/ui/UnderBar';
import { setCompact, useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import { Text } from '@/ui/Text';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { DhikrCard } from '@/components/Adhkar';
import { useSaidToday } from '@/lib/adhkar';
import { buzz, feelAnswer } from '@/lib/haptics';
import { goTo } from '@/lib/ways';
import { usePalette, type Palette } from '@/lib/theme';
import { useLater } from '@/lib/hooks/useLater';

function DhikrPage({ item, occasion, count, onTap, onReset, height, top, bottom, palette, onScroll }: { item: Dhikr; occasion: AdhkarOccasion; count: number; onTap: () => void; onReset: () => void; height: number; top: number; bottom: number; onScroll: ReturnType<typeof useShrinkOnScroll>; palette: Palette }
) {
  return (
    <ScrollView style={{ height }} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: top + 16, paddingBottom: bottom + 16 }}>
      <DhikrCard item={item} occasion={occasion} counter={{ count, onTap, onReset }} palette={palette} />
    </ScrollView>
  );
}

export default function DhikrScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const [topSpace, setUnder] = useUnderBarSpace();
  const onScroll = useShrinkOnScroll();
  const params = useLocalSearchParams<{ occasion?: string; id?: string }>();
  const occasion: AdhkarOccasion = (ADHKAR_OCCASIONS as readonly string[]).includes(params.occasion ?? '') ? params.occasion as AdhkarOccasion : 'morning';
  const items = adhkarFor(occasion);
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex(item => item.id === params.id)));
  const [count, say] = useSaidToday();
  const next = useLater();
  const go = useCallback((to: number) => { next.cancel(); setCompact(false); setIndex(Math.min(items.length - 1, Math.max(0, to))); }, [items.length, next]);
  const tap = (item: Dhikr, at: number) => {
    const id = saidKey(occasion, item.id);
    if (saidDone(count, id)) return;
    const target = dhikrTarget(item);
    if (saidCount(count, id) + 1 >= target) feelAnswer(true);
    else buzz();
    say(id, target);
    if (saidCount(count, id) + 1 >= target && at + 1 < items.length) next.after(600, () => { setCompact(false); setIndex(at + 1); });
  };
  const back = () => (router.canGoBack() ? router.back() : goTo('/utilities'));
  const said = items.filter(item => saidDone(count, saidKey(occasion, item.id))).length;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <UnderBar leaves onHeight={setUnder}>
        <View style={{ paddingHorizontal: 16 }}><PageTitle text={`أذكار ${ADHKAR_TITLES[occasion]}`} /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 6 }}>
          <StepDots names={items.map(item => item.id)} at={index} done={items.map(item => saidDone(count, saidKey(occasion, item.id)))} palette={palette}
            label={`الذكر ${num(index + 1)} من ${num(items.length)}، قلت ${num(said)}`} />
          <Text style={{ color: palette.muted, fontSize: 13 }}>{num(index + 1)} من {num(items.length)}</Text>
        </View>
      </UnderBar>
      <Pager data={items} index={index} onIndex={go} keyOf={item => item.id}
        renderPage={(item, size) => {
          const at = items.indexOf(item);
          const id = saidKey(occasion, item.id);
          return <DhikrPage item={item} occasion={occasion} count={saidCount(count, id)} height={size.height} top={topSpace} bottom={bottom} palette={palette} onScroll={onScroll}
            onTap={() => tap(item, at)} onReset={() => say(id, null)} />;
        }} />
    </View>
  );
}
