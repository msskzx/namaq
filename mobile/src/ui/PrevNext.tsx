import { View } from 'react-native';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import { Text } from '@/ui/Text';
import { usePalette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';

export type Step = { name: string; label: string; onPress: () => void };

export default function PrevNext({ before, after, where }: { before?: Step; after?: Step; where?: string }) {
  const palette = usePalette();
  const linked = useLinked();
  if (!linked || (!before && !after)) return null;
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 8 }}>
      {before ? <IconButton tone="ink" Icon={ArrowRight} name={before.name} label={before.label} onPress={before.onPress} /> : <View style={{ minWidth: 44 }} />}
      {where ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'center' }}>{where}</Text> : null}
      {after ? <IconButton tone="ink" Icon={ArrowLeft} name={after.name} label={after.label} onPress={after.onPress} /> : <View style={{ minWidth: 44 }} />}
    </View>
  );
}
