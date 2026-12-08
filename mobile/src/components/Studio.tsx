import { Pressable, View } from 'react-native';
import { Text } from '@/ui/Text';
import { Clapperboard, Pause, Spline, Play, RotateCcw, Send, Timer } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { closeStudio, openStudio, pause, play, setPrefs, SPEEDS, stop, TIMERS, useGrowth } from '@/lib/growPlayer';
import type { StudioKind } from '@/lib/growPlayer';
import type { Palette } from '@/lib/theme';
import IconButton, { StandardButton } from '@/ui/IconButton';

function Chip({ label, text, onPress, palette, active }: { label: string; text: string; onPress: () => void; palette: Palette; active?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={{ minWidth: 44, height: 36, paddingHorizontal: 8, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: active ? palette.accent : palette.rule }}>
      <Text style={{ color: palette.ink, fontWeight: active ? '700' : 'normal', fontSize: 14, fontVariant: ['tabular-nums'], writingDirection: 'ltr' }}>{text}</Text>
    </Pressable>
  );
}

const next = <T,>(list: T[], value: T) => list[(list.indexOf(value) + 1) % list.length];

const LABELS: Record<StudioKind, { studio: string; watch: string; ask: string; askName: string; from: string }> = {
  tree: { studio: 'استوديو النمو', watch: 'شاهد الشجرة تنمو', ask: 'اكمل الآيات', askName: 'اختبرني', from: 'من الآية' },
  matrix: { studio: 'استوديو الروابط', watch: 'شاهد الروابط', ask: 'تذكّر الرابط', askName: 'اختبرني', from: 'من الرابط' },
  read: { studio: 'استوديو القراءة', watch: 'اقرأ مع التظليل', ask: '', askName: '', from: 'من الآية' },
};

export function StudioButton(_: { palette: Palette }) {
  const growth = useGrowth();
  if (!growth.total) return null;
  return <IconButton name="استوديو" label={LABELS[growth.kind].studio} onPress={openStudio} Icon={Clapperboard} tone="ink" />;
}

export function StudioControls({ palette, onVideo, choice }: { palette: Palette; onVideo?: () => void;
  choice?: { connections: boolean; toggle: () => void } }) {
  const growth = useGrowth();
  const active = growth.status === 'playing' || growth.status === 'paused';
  const playing = growth.status === 'playing';
  const labels = LABELS[growth.kind];
  const label = playing ? 'إيقاف مؤقت' : growth.status === 'paused' ? 'متابعة' : growth.status === 'done' ? 'إعادة' : labels.watch;
  const askable = growth.kind !== 'read';
  const ask = askable && growth.mode === 'ask';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 }}>
      <Chip label={`السرعة ${growth.speed}×`} text={`${growth.speed}×`} onPress={() => setPrefs({ speed: next(SPEEDS, growth.speed) })} palette={palette} />
      {ask && <Chip label={`مهلة السؤال ${growth.timer ? num(growth.timer) : '∞'}`} text={growth.timer ? `${growth.timer}s` : '∞'} onPress={() => setPrefs({ timer: next(TIMERS, growth.timer) })} palette={palette} active={!!growth.timer} />}
      {choice && <IconButton name="الروابط" label="الروابط" onPress={choice.toggle} Icon={Spline} on={choice.connections} tone="ink" />}
      {askable && <IconButton name={labels.askName} label={labels.ask} onPress={() => setPrefs({ mode: ask ? 'watch' : 'ask' })} Icon={Timer} on={ask} tone="ink" />}
      <IconButton name={playing ? 'أوقف' : growth.status === 'paused' ? 'تابع' : growth.status === 'done' ? 'أعِد' : 'شاهد'} label={label} onPress={() => (active ? pause(playing) : void play())} Icon={playing ? Pause : Play} on={active} tone="ink" />
      <IconButton name="أعِد" label="إعادة ضبط" onPress={stop} Icon={RotateCcw} tone="ink" />
      {onVideo && <IconButton name="فيديو" label="مشاركة كفيديو" onPress={onVideo} Icon={Send} tone="ink" />}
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
          <Pressable key={i} onPress={() => void play(i)} accessibilityRole="button" accessibilityLabel={`${LABELS[growth.kind].from} ${num(i + 1)}`} style={{ flex: 1, height: 20, justifyContent: 'center' }}>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: done ? palette.green : palette.rule }} />
          </Pressable>
        );
      })}
    </View>
  );
}
