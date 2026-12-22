import { useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Copy } from 'lucide-react-native';
import { startupMarks, startupReport } from '@shared/startupTiming';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import PageTitle from '@/ui/PageTitle';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';

export default function StartupScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const [report] = useState(() => startupReport(startupMarks(), `${Platform.OS} ${Platform.Version}`));
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void Clipboard.setStringAsync(report).then(() => setCopied(true));
  };
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 12 }}>
        <PageTitle text="زمن الفتح" />
        <Card palette={palette}>
          <Text selectable style={{ color: palette.ink, fontSize: 13, fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), writingDirection: 'ltr', textAlign: 'left' }}>{report}</Text>
        </Card>
        <Button label={copied ? 'نُسخ' : 'انسخ'} Icon={Copy} onPress={copy} />
      </ScrollView>
    </View>
  );
}
