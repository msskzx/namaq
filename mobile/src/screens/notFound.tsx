import { View } from 'react-native';
import { router } from 'expo-router';
import { House } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '@/ui/Button';
import Empty from '@/ui/Empty';
import { usePalette } from '@/lib/theme';

export default function NotFoundScreen() {
  const palette = usePalette();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.paper }}>
      <View style={{ flex: 1, justifyContent: 'center', padding: 16 }}>
        <Empty text="لا صفحة بهذا العنوان." palette={palette} />
        <Button label="الرئيسية" Icon={House} variant="primary" onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}
