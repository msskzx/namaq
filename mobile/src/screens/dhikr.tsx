import { useCallback, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ADHKAR_OCCASIONS, adhkarFor, dhikrTarget, type AdhkarOccasion, type Dhikr } from '@shared/adhkar';
import { ADHKAR_TITLES } from '@shared/adhkarCite';
import { saidCount, saidDone, saidKey } from '@shared/adhkarCount';
import { num } from '@shared/quran/arabicNumber';
import TopBar from '@/ui/TopBar';
import { setCompact } from '@/lib/chrome';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePageScroll, usePicturePage } from '@/ui/PicturePage';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import { Text } from '@/ui/Text';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { DhikrCard } from '@/components/Adhkar';
import { useSaidToday } from '@/lib/adhkar';
import { buzz, feelAnswer } from '@/lib/haptics';
import { goTo } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { useLater } from '@/lib/hooks/useLater';

function DhikrPage({ item, occasion, steps, count, onTap, onReset, height, bottom, palette, at, pages }: { steps: ReactNode; item: Dhikr; occasion: AdhkarOccasion; count: number; onTap: () => void; onReset: () => void; height: number; bottom: number; at: number; pages: ReturnType<typeof usePicturePage>['pages']; palette: Palette }) {
  const onScroll = usePageScroll(pages, String(at));
  return (
    <ScrollView style={{ height }} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom + 16, gap: 14 }}>
      <PageHead art="adhkar" title={`أذكار ${ADHKAR_TITLES[occasion]}`} palette={palette} />
      {steps}
      <DhikrCard item={item} occasion={occasion} counter={{ count, onTap, onReset }} palette={palette} />
    </ScrollView>
  );
}

export default function DhikrScreen() {
  const bottom = useTabBarSpace();
  const params = useLocalSearchParams<{ occasion?: string; id?: string }>();
  const occasion: AdhkarOccasion = (ADHKAR_OCCASIONS as readonly string[]).includes(params.occasion ?? '') ? params.occasion as AdhkarOccasion : 'morning';
  const items = adhkarFor(occasion);
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex(item => item.id === params.id)));
  const { palette, pages, atHead } = usePicturePage('adhkar', String(index));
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
  const steps = (at: number) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <StepDots names={items.map(item => item.id)} at={at} done={items.map(item => saidDone(count, saidKey(occasion, item.id)))} palette={palette}
        label={`الذكر ${num(at + 1)} من ${num(items.length)}، قلت ${num(said)}`} />
      <Text style={{ color: palette.muted, fontSize: 13 }}>{num(at + 1)} من {num(items.length)}</Text>
    </View>
  );
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <Pager data={items} index={index} onIndex={go} keyOf={item => item.id}
        renderPage={(item, size) => {
          const at = items.indexOf(item);
          const id = saidKey(occasion, item.id);
          return <DhikrPage item={item} steps={steps(at)} occasion={occasion} count={saidCount(count, id)} height={size.height} bottom={bottom} palette={palette} at={at} pages={pages}
            onTap={() => tap(item, at)} onReset={() => say(id, null)} />;
        }} />
    </PicturePage>
  );
}
