import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Volume2 } from 'lucide-react-native';
import Button from '@/ui/Button';
import { StandardButton } from '@/ui/IconButton';
import RoundBack from '@/ui/RoundBack';
import { Text } from '@/ui/Text';
import { ON_PICTURE } from '@/lib/theme';

const WORD = 60;

export function GameBar({ leave, again }: { leave: () => void; again?: () => void }) {
  const { top } = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: top + 6, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
      <RoundBack><StandardButton kind="close" label="أغلق اللعبة" tone="ink" onPress={leave} /></RoundBack>
      {again ? <RoundBack><Button Icon={Volume2} variant="plain" accessibilityLabel="أعد الصوت" onPress={again} pill /></RoundBack> : null}
    </View>
  );
}

export function GameWord({ text }: { text: string }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Animated.View key={text} entering={FadeIn.duration(260)} pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 16, right: 16, bottom: bottom + 24 }}>
      <Text allowFontScaling={false} style={{ color: ON_PICTURE.ink, fontSize: WORD, lineHeight: WORD * 1.7, fontWeight: '700', textAlign: 'center' }}>{text}</Text>
    </Animated.View>
  );
}

export function GameEnd({ leave }: { leave: () => void }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Animated.View entering={FadeIn.duration(260)} style={{ position: 'absolute', left: 16, right: 16, bottom: bottom + 32, alignItems: 'center' }}>
      <Button label="أغلق اللعبة" variant="primary" big pill onPress={leave} />
    </Animated.View>
  );
}
