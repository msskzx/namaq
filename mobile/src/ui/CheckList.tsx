import { useState } from 'react';
import { View } from 'react-native';
import { Check, ChevronDown, ChevronUp, Circle } from 'lucide-react-native';
import Svg, { Circle as Round } from 'react-native-svg';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import ArtThumb from '@/ui/ArtThumb';
import { StandardButton } from '@/ui/IconButton';
import type { SectionPicture } from '@/ui/sectionPicture';
import { stepLeft, stepNext } from '@/lib/palette';
import type { Palette } from '@/lib/theme';

type Item = { label: string; picture: SectionPicture; done: boolean; later?: boolean; onPress: () => void };

const MARK = 26;
const ROW = { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 } as const;

const Done = ({ palette }: { palette: Palette }) => (
  <View style={{ width: MARK, height: MARK, borderRadius: MARK / 2, backgroundColor: palette.doneFill, alignItems: 'center', justifyContent: 'center' }}><Check size={17} strokeWidth={3} color={palette.onDone} /></View>
);

function Next({ label, picture, press, onPress, palette }: Pick<Item, 'label' | 'picture' | 'onPress'> & { press: string; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label}، ${press}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, marginHorizontal: -6, marginVertical: 4, borderRadius: 14, backgroundColor: stepNext(palette), opacity: pressed ? 0.7 : 1 })}>
      <ArtThumb picture={picture} width={128} height={82} corner={10} />
      <View style={{ flex: 1, alignItems: 'flex-start', gap: 6 }}>
        <Text style={{ color: palette.ink, fontSize: 18, lineHeight: 28, fontWeight: '700', textAlign: 'right' }}>{label}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 18, minHeight: 36, paddingHorizontal: 14, backgroundColor: palette.accentFill }}>
          <Svg width={20} height={20}><Round cx={10} cy={10} r={3.5} fill={palette.onAccent} /><Round cx={10} cy={10} r={8} stroke={palette.onAccent} strokeWidth={1.2} fill="none" /></Svg>
          <Text style={{ color: palette.onAccent, fontSize: 15, lineHeight: 26 }}>{press}</Text>
        </View>
      </View>
    </Tap>
  );
}

export default function CheckList({ title, closeLabel, onClose, press, finished, items, palette }: { title: string; closeLabel: string; onClose: () => void; press: string; finished: { title: string; line: string }; items: readonly Item[]; palette: Palette }) {
  const [open, setOpen] = useState(false);
  const More = open ? ChevronUp : ChevronDown;
  const count = items.filter(item => item.done).length;
  const next = items.find(item => !item.done);
  return (
    <View style={{ borderRadius: 16, backgroundColor: palette.card, paddingHorizontal: 14, paddingBottom: 8, marginTop: 8, marginBottom: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, lineHeight: 30, fontWeight: '700' }}>{next ? title : finished.title}</Text>
        <Text style={{ flex: 1, color: palette.green, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{count ? `${num(count)} من ${num(items.length)}` : ''}</Text>
        <View style={{ marginLeft: -12 }}><StandardButton kind="close" label={closeLabel} onPress={onClose} /></View>
      </View>
      <View style={{ flexDirection: 'row', gap: 5, marginBottom: 8 }}>
        {items.map(({ label }, at) => <View key={label} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: at < count ? palette.doneFill : stepLeft(palette) }} />)}
      </View>
      {!next && <View style={ROW}>
        <Done palette={palette} />
        <Text style={{ flex: 1, color: palette.muted, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>{finished.line}</Text>
      </View>}
      {next && items.filter(item => open || !item.later).map(item => (item === next ? <Next key={item.label} {...item} press={press} palette={palette} /> : (
        <Tap key={item.label} onPress={item.onPress} accessibilityRole="button" accessibilityLabel={`${item.label}، ${item.done ? 'تمت' : press}`}
          style={({ pressed }) => ({ ...ROW, opacity: pressed ? 0.7 : 1 })}>
          <ArtThumb picture={item.picture} width={70} height={42} corner={8} faded={item.done} />
          <Text style={{ flex: 1, color: item.done ? palette.muted : palette.ink, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{item.label}</Text>
          {item.done ? <Done palette={palette} /> : <Circle size={MARK} strokeWidth={1.6} color={palette.rule} />}
        </Tap>
      )))}
      {next && items.some(item => item.later) && (
        <Tap onPress={() => setOpen(was => !was)} accessibilityRole="button" accessibilityState={{ expanded: open }}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, opacity: pressed ? 0.7 : 1 })}>
          <Text style={{ color: palette.muted, fontSize: 16, lineHeight: 28 }}>{open ? 'أقل' : 'المزيد'}</Text>
          <More size={20} color={palette.muted} />
        </Tap>
      )}
    </View>
  );
}
