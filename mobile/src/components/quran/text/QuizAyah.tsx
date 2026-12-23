import { View } from 'react-native';
import type { Palette } from '@/lib/theme';
import Card, { useInsideCard } from '@/ui/Card';
import AyahPlace from './AyahPlace';

export function QuizAyat({ children }: { children: React.ReactNode }) {
  const inside = useInsideCard();
  return <View style={inside ? undefined : { gap: 10, paddingHorizontal: 12, paddingVertical: 8 }}>{children}</View>;
}

export default function QuizAyah({ keys, palette, children }: { keys: string[]; palette: Palette; children: React.ReactNode }) {
  const inside = useInsideCard();
  const asked = <>
    <AyahPlace keys={keys} read="none" pad={12} palette={palette} />
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, gap: 2 }}>{children}</View>
  </>;
  return inside ? <View>{asked}</View> : <Card palette={palette} pad={0} clip>{asked}</Card>;
}
