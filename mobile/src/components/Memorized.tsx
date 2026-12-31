import { memo, useCallback, useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { BookOpenCheck, Check } from 'lucide-react-native';
import { AMMA, memorizedPrefer, memorizedQuestions, readMemorized, readMemorizedAsked, setMemorizedAsked, subscribeMemorized, subscribeMemorizedAsked, writeMemorized, type Memorized } from '@shared/memorized';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import Toggle from '@/ui/Toggle';
import Choices from '@/ui/Choices';
import Sheet from '@/ui/Sheet';
import { useAskOver } from '@/ui/ModalBar';
import { surahNames } from '@/lib/branches';
import { type Palette } from '@/lib/theme';
import { StandardButton } from '@/ui/IconButton';
import { Tap } from '@/ui/Tap';
import Card from '@/ui/Card';
import SettingRow from '@/ui/SettingRow';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useReadyOrOwn } from '@/lib/hooks/useReadyOrOwn';
import { heldStore } from '@/lib/hooks/heldStore';
import { fillStyle } from '@/ui/fillStyle';

const useMemorized = () => useSyncExternalStore(subscribeMemorized, readMemorized);

const settled = heldStore({ read: readMemorized, subscribe: subscribeMemorized });
export const useSettledMemorized = settled.useValue;

export function memorizedLabel(memorized: Memorized | null) {
  if (!memorized) return 'لم تختر بعد';
  if ('all' in memorized) return 'القرآن كله';
  const names = memorized.unit === 'juz' ? memorized.picked.map(num) : memorized.picked.map(n => surahNames[n] ?? num(n));
  return `${memorized.unit === 'juz' ? 'الأجزاء' : 'السور'} ${names.join('، ')}`;
}

type CellProps = { n: number; on: boolean; onToggle: (n: number) => void; palette: Palette };
const cell = (on: boolean, palette: Palette) => ({ borderWidth: 1, borderColor: on ? palette.accent : palette.rule, backgroundColor: on ? palette.accentFill : 'transparent' });

const JuzCell = memo(function JuzCell({ n, on, onToggle, palette }: CellProps) {
  return (
    <Tap onPress={() => onToggle(n)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={`الجزء ${num(n)}`}
      style={{ flexBasis: '14.5%', flexGrow: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', ...cell(on, palette) }}>
      <Text style={{ color: on ? palette.onAccent : palette.ink, fontSize: 17 }}>{num(n)}</Text>
    </Tap>
  );
});

const SurahRow = memo(function SurahRow({ n, on, onToggle, palette }: CellProps) {
  return (
    <Tap onPress={() => onToggle(n)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={surahNames[n]}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, borderColor: palette.paperDeep }}>
      <Text style={{ width: 30, color: palette.muted, fontSize: 13, textAlign: 'center' }}>{num(n)}</Text>
      <Text style={{ flex: 1, color: palette.ink, fontSize: 16, textAlign: 'right' }}>{surahNames[n]}</Text>
      <View style={{ width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center', ...cell(on, palette) }}>
        {on && <Check size={16} color={palette.onAccent} />}
      </View>
    </Tap>
  );
});

const isAmma = (memorized: Memorized | null) => !!memorized && 'unit' in memorized && memorized.unit === 'juz' && memorized.picked.join() === '30';

export function MemorizedPicker({ palette }: { palette: Palette }) {
  const memorized = useMemorized();
  settled.useHold();
  const all = !!memorized && 'all' in memorized;
  const { at, ready, own } = useReadyOrOwn<'amma' | 'all', Memorized | null>({ from: all ? 'all' : isAmma(memorized) ? 'amma' : memorized ? 'own' : null, value: memorized, write: writeMemorized });
  const answer = (id: 'amma' | 'all', value: Memorized) => { ready(id, value); setMemorizedAsked(); };
  const [unit, setUnit] = useState<'juz' | 'surah'>(() => (memorized && 'unit' in memorized ? memorized.unit : 'juz'));
  useOnChange([memorized], () => { if (memorized && 'unit' in memorized) setUnit(memorized.unit); });
  const picked = memorized && 'unit' in memorized && memorized.unit === unit ? memorized.picked : [];
  const toggle = useCallback((n: number) => {
    const now = readMemorized();
    const was = now && 'unit' in now && now.unit === unit ? now.picked : [];
    const next = was.includes(n) ? was.filter(p => p !== n) : [...was, n];
    writeMemorized(next.length ? { unit, picked: next } : null);
    setMemorizedAsked();
  }, [unit]);
  const [replacement, setReplacement] = useState<number | null>(null);
  const switching = memorized && 'unit' in memorized && memorized.unit !== unit;
  const replace = useAskOver(() => { if (replacement !== null) toggle(replacement); }, {
    title: 'هل تريد استبدال ما تحفظه؟',
    text: unit === 'juz' ? 'سيحلّ الجزء الذي اخترته محلّ السور المحفوظة في إعداداتك.' : 'ستحلّ السورة التي اخترتها محلّ الأجزاء المحفوظة في إعداداتك.',
    stay: 'احتفظ باختياري', go: 'استبدل',
  });
  const choose = switching ? (n: number) => { setReplacement(n); replace.ask(); } : toggle;
  return (
    <View style={{ gap: 10 }}>
      <Choices palette={palette} at={at} choices={[
        { id: 'amma', name: 'جزء عمّ', line: 'من النبأ إلى الناس', pick: () => answer('amma', AMMA) },
        { id: 'all', name: 'القرآن كله', line: 'الأجزاء الثلاثون', pick: () => answer('all', { all: true }) },
        { id: 'own', name: 'أختار بنفسي', line: 'أجزاء أو سور', pick: () => own(all ? null : memorized) },
      ]} />
      {at === 'own' && <>
        <View accessibilityRole="radiogroup" accessibilityLabel="أختار" style={{ flexDirection: 'row', borderWidth: 1, borderColor: palette.rule, borderRadius: 10, padding: 2, gap: 2 }}>
          {(['juz', 'surah'] as const).map(value => {
            const on = unit === value;
            return (
              <Tap key={value} onPress={() => setUnit(value)} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: 8, ...fillStyle(palette, on) }}>
                <Text style={{ color: on ? palette.onAccent : palette.ink, fontSize: 15 }}>{value === 'juz' ? 'الأجزاء' : 'السور'}</Text>
              </Tap>
            );
          })}
        </View>
        {switching && <Text numberOfLines={2} style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{`اختيارك الحالي: ${memorizedLabel(memorized)}`}</Text>}
        {replace.prompt}
        {unit === 'juz' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {Array.from({ length: 30 }, (_, i) => i + 1).map(n => <JuzCell key={n} n={n} on={picked.includes(n)} onToggle={choose} palette={palette} />)}
          </View>
        ) : (
          <ScrollView nestedScrollEnabled style={{ height: 280, borderWidth: 1, borderColor: palette.rule, borderRadius: 10 }}>
            {Array.from({ length: 114 }, (_, i) => i + 1).map(n => <SurahRow key={n} n={n} on={picked.includes(n)} onToggle={choose} palette={palette} />)}
          </ScrollView>
        )}
      </>}
      <Text style={{ color: palette.muted, fontSize: 13 }}>لا يُعرض هذا لأحد، ولا يُحسب منه شيء.</Text>
    </View>
  );
}

export function MemorizedSetting({ palette }: { palette: Palette }) {
  const memorized = useMemorized();
  const questions = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  const prefer = useSyncExternalStore(memorizedPrefer.subscribe, memorizedPrefer.read);
  return (
    <View style={{ gap: 6 }}>
      <SettingRow Icon={BookOpenCheck} title="ما أحفظه" value={memorizedLabel(memorized)} palette={palette}>
        <MemorizedPicker palette={palette} />
      </SettingRow>
      {memorized && <>
        <Toggle on={questions} onChange={memorizedQuestions.write} label="الأسئلة مما أحفظ فقط" palette={palette} />
        <Toggle on={prefer} onChange={memorizedPrefer.write} label="قدّم ما أحفظه في التأمل" palette={palette} />
      </>}
    </View>
  );
}

export function MemorizedPrompt({ palette }: { palette: Palette }) {
  const memorized = useMemorized();
  const asked = useSyncExternalStore(subscribeMemorizedAsked, readMemorizedAsked);
  const [picking, setPicking] = useState(false);
  if ((asked || memorized) && !picking) return null;
  return (
    <>
      <Card palette={palette} dashed pad={12} gap={8} style={{ marginVertical: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <BookOpenCheck size={20} color={palette.ink} />
          <Text accessibilityRole="header" style={{ flex: 1, color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>ما الذي تحفظه؟</Text>
          <StandardButton kind="close" label="إغلاق" onPress={setMemorizedAsked} size="small" />
        </View>
        <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 23, textAlign: 'right' }}>أسئلة القرآن الآن من جزء عمّ. اختر ما تحفظه لتأتيك منه، ويتقدّم في التأمل. تجده في الإعدادات أيضًا.</Text>
        <Tap onPress={() => setPicking(true)} accessibilityRole="button" accessibilityLabel="اختر ما تحفظه"
          style={({ pressed }) => ({ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, minHeight: 40, borderRadius: 10, ...fillStyle(palette, true), opacity: pressed ? 0.8 : 1 })}>
          <Check size={18} color={palette.onAccent} />
          <Text style={{ color: palette.onAccent, fontSize: 16 }}>اختر</Text>
        </Tap>
      </Card>
      <Sheet open={picking} onClose={() => { setPicking(false); setMemorizedAsked(); }} palette={palette} title="ما أحفظه">
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }}>
          <MemorizedPicker palette={palette} />
        </ScrollView>
      </Sheet>
    </>
  );
}
