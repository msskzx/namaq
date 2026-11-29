import { AppState, Dimensions, Platform, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { isTablet } from '@/ui/column';
import { Stack, ThemeProvider, DarkTheme, DefaultTheme, LocaleProvider } from 'expo-router';
import { usePalette } from '@/lib/theme';
import { startAlerts } from '@/lib/adhan';
import { syncPacks } from '@/lib/listenFiles';
import { warmScreens } from '@/lib/lazyScreen';
import ShareSheet from '@/components/ShareSheet';
import SaveNotice from '@/components/SaveNotice';
import BackToQuiz from '@/components/BackToQuiz';
import AyahMenuHost from '@/components/AyahMenuHost';
import { useStackOptions } from '@/lib/stackOptions';
import { noteRootPage } from '@/lib/ways';
import { leave } from '@/lib/storage';
import { reportError } from '@shared/errors';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';

const WARM_AFTER_MS = 1500;

export default function AppShell({ onReady }: { onReady: () => void }) {
  const palette = usePalette();
  const stack = useStackOptions();
  useWhileOpen(() => {
    onReady();
    startAlerts();
    syncPacks();
    const { width, height } = Dimensions.get('screen');
    if (Platform.OS !== 'web' && !isTablet(width, height)) void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(error => reportError('app: lock portrait', error));
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') leave(); });
    const stopWarming = warmScreens(WARM_AFTER_MS);
    return () => { sub.remove(); stopWarming(); };
  });
  const base = palette.scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: palette.paper, card: palette.paper, text: palette.ink, border: palette.rule, primary: palette.accent } };
  return (
    <ThemeProvider value={theme}>
      <LocaleProvider direction="rtl">
        <View style={{ flex: 1, direction: 'rtl', backgroundColor: palette.paper }}>
          <AyahMenuHost>
          <Stack screenOptions={stack} screenListeners={({ route }) => ({ focus: () => noteRootPage(route.name) })}>
            <Stack.Screen name="(tabs)" options={{ contentStyle: { backgroundColor: palette.paper } }} />
            <Stack.Screen name="scene" options={{ contentStyle: { backgroundColor: palette.paper } }} />
            <Stack.Screen name="library" />
            <Stack.Screen name="ayah" />
            <Stack.Screen name="about" />
            <Stack.Screen name="privacy" />
            <Stack.Screen name="attributions" />
            <Stack.Screen name="prophets/[slug]" />
            <Stack.Screen name="quiz/play" options={{ gestureEnabled: false }} />
            <Stack.Screen name="quiz/party/[code]" options={{ gestureEnabled: false }} />
          </Stack>
          </AyahMenuHost>
          <BackToQuiz />
          <ShareSheet />
          <SaveNotice />
        </View>
      </LocaleProvider>
    </ThemeProvider>
  );
}
