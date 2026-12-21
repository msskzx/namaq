import { Pressable, View } from 'react-native';
import { Clapperboard, Pause, Play, RotateCcw, Send, Timer } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { closeStudio, openStudio, pause, play, setPrefs, SPEEDS, stop, TIMERS, useGrowth } from '@/lib/growPlayer';
import type { StudioKind } from '@/lib/growPlayer';
import type { Palette } from '@/lib/theme';
import IconButton, { StandardButton } from '@/ui/IconButton';
import CycleChip from '@/ui/CycleChip';

const next = <T,>(list: T[], value: T) => list[(list.indexOf(value) + 1) % list.length];

const LABELS: Record<StudioKind, { studio: string; watch: string; ask: string; askName: string; from: string }> = {
  tree: { studio: 'استوديو النمو', watch: 'شاهد الشجرة تنمو', ask: 'اكمل الآيات', askName: 'اختبرني', from: 'من الآية' },
  read: { studio: 'استوديو القراءة', watch: 'اقرأ مع التظليل', ask: '', askName: '', from: 'من الآية' },
};

export function StudioButton(_: { palette: Palette }) {
  const growth = useGrowth();
  if (!growth.total) return null;
  return <IconButton name="استوديو" label={LABELS[growth.kind].studio} onPress={openStudio} Icon={Clapperboard} tone="ink" />;
}

export function StudioControls({ palette, onVideo }: { palette: Palette; onVideo?: () => void }) {
  const growth = useGrowth();
  const active = growth.status === 'playing' || growth.status === 'paused';
  const playing = growth.status === 'playing';
  const labels = LABELS[growth.kind];
  const label = playing ? 'إيقاف مؤقت' : growth.status === 'paused' ? 'متابعة' : growth.status === 'done' ? 'إعادة' : labels.watch;
  const askable = growth.kind !== 'read';
  const ask = askable && growth.mode === 'ask';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 }}>
      <CycleChip label={`السرعة ${growth.speed}×`} text={`${growth.speed}×`} onPress={() => setPrefs({ speed: next(SPEEDS, growth.speed) })} palette={palette} />
      {ask && <CycleChip label={`مهلة السؤال ${growth.timer ? num(growth.timer) : '∞'}`} text={growth.timer ? `${growth.timer}s` : '∞'} onPress={() => setPrefs({ timer: next(TIMERS, growth.timer) })} palette={palette} active={!!growth.timer} />}
      {askable && <IconButton name={labels.askName} label={labels.ask} onPress={() => setPrefs({ mode: ask ? 'watch' : 'ask' })} Icon={Timer} on={ask} tone="ink" />}
      <IconButton name={playing ? 'أوقف' : growth.status === 'paused' ? 'تابع' : growth.status === 'done' ? 'أعِد' : 'شاهد'} label={label} onPress={() => (active ? pause(playing) : void play())} Icon={playing ? Pause : Play} on={active} tone="ink" />
      <IconButton name="أعِد" label="إعادة ضبط" onPress={stop} Icon={RotateCcw} tone="ink" />
      {onVideo && <IconButton name="فيديو" label="شارك كفيديو" onPress={onVideo} Icon={Send} tone="ink" />}
      <View style={{ flex: 1 }} />
      <StandardButton label="إغلاق الاستوديو" onPress={closeStudio} kind="close" tone="ink" />
    </View>
  );
}

export function StudioProgress({ palette }: { palette: Palette }) {
  const growth = useGrowth();
  if (!growth.studio || !growth.total) return null;
  return (
    <View style={{ direction: 'rtl', flexDirection: 'row', gap: 4, paddingHorizontal: 12, paddingTop: 6 }}>
      {Array.from({ length: growth.total }, (_, i) => {
        const done = growth.status === 'done' || (growth.status !== 'idle' && i <= growth.at);
        return (
          <Pressable key={i} onPress={() => void play(i)} hitSlop={{ top: 12, bottom: 12, left: 2, right: 2 }} accessibilityRole="button" accessibilityLabel={`${LABELS[growth.kind].from} ${num(i + 1)}`} style={{ flex: 1, height: 20, justifyContent: 'center' }}>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: done ? palette.green : palette.rule }} />
          </Pressable>
        );
      })}
    </View>
  );
}
