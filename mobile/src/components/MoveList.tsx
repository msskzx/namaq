import { useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { Play } from 'lucide-react-native';
import { readGestures, serverGestures, subscribeGestures } from '@shared/readerGestures';
import type { MoveHintId } from '@shared/tabHints';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';
import { openIntent } from '@/lib/ways';

const MOVES: { id: MoveHintId; move: string; does: string; needs?: 'long' | 'double' }[] = [
  { id: 'hold', move: 'أطِل الضغط على آية', does: 'تظهر أزرارها', needs: 'long' },
  { id: 'words', move: 'أطِل الضغط على كلمة ثم اسحب', does: 'تختار ما تمرّ عليه', needs: 'long' },
  { id: 'twice', move: 'اضغط الآية مرتين', does: 'توضع عليها علامة «نسيت»', needs: 'double' },
  { id: 'lift', move: 'اختر آية ثم اسحب لأعلى', does: 'تُحفظ', needs: 'double' },
  { id: 'fasila', move: 'اسحب الصفحة لأعلى', does: 'تنتقل الفاصلة إليها' },
  { id: 'index', move: 'اسحب الصفحة لأسفل', does: 'يظهر الفهرس' },
];

export default function MoveList({ palette }: { palette: Palette }) {
  const { read } = useSyncExternalStore(subscribeGestures, readGestures, serverGestures);
  const works = { long: read.long === 'actions', double: read.double === 'forgot' };
  return (
    <View style={{ paddingBottom: 8 }}>
      {MOVES.filter(({ needs }) => !needs || works[needs]).map(({ id, move, does }) => (
        <TapRow key={id} label={`${move}: ${does}`} hint="يعرض شرحها على صفحة المصحف" onPress={() => openIntent({ tab: 'read', show: id })} style={{ alignItems: 'center', gap: 12, paddingVertical: 6 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontSize: 16 }}>{move}</Text>
            <Text style={{ color: palette.muted, fontSize: 14 }}>{does}</Text>
          </View>
          <Play size={18} color={palette.accent} />
        </TapRow>
      ))}
    </View>
  );
}
