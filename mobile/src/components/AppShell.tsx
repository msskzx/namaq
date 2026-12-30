import { AppState, Dimensions, Platform, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { isTablet } from '@/ui/column';
import { Stack, ThemeProvider, DarkTheme, DefaultTheme, LocaleProvider, useNavigationContainerRef } from 'expo-router';
import { usePalette } from '@/lib/theme';
import { startAlerts } from '@/lib/adhan';
import { syncPacks } from '@/lib/listenFiles';
import { warmScreens } from '@/lib/lazyScreen';
import ShareSheet from '@/components/ShareSheet';
import ScenePictures from '@/components/scenes/ScenePictures';
import SaveNotice from '@/components/SaveNotice';
import PictureGrow from '@/ui/PictureGrow';
import AyahMenuHost from '@/components/AyahMenuHost';
import ListenHost from '@/components/ListenHost';
import { useStackOptions } from '@/lib/stackOptions';
import { leafKey } from '@/lib/routeLeaf';
import { pageShown } from '@/lib/openOnce';
import { leave } from '@/lib/storage';
import { reportError } from '@shared/errors';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { readerHoldsOrientation } from '@/lib/hooks/useReaderOrientation';

const WARM_AFTER_MS = 1500;

export default function AppShell({ onReady }: { onReady: () => void }) {
  const palette = usePalette();
  const stack = useStackOptions(false);
  const navigation = useNavigationContainerRef();
  useWhileOpen(() => {
    onReady();
    startAlerts();
    syncPacks();
    const { width, height } = Dimensions.get('screen');
    if (Platform.OS !== 'web' && !isTablet(width, height) && !readerHoldsOrientation()) void ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(error => reportError('app: lock portrait', error));
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') leave(); });
    const stopWarming = warmScreens(WARM_AFTER_MS);
    const notePage = () => pageShown(leafKey(navigation.getRootState()));
    if (navigation.isReady()) notePage();
    const stopWatching = navigation.addListener('state', notePage);
    return () => { sub.remove(); stopWarming(); stopWatching(); };
  });
  const base = palette.scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: palette.paper, card: palette.paper, text: palette.ink, border: palette.rule, primary: palette.accent } };
  return (
    <ThemeProvider value={theme}>
      <LocaleProvider direction="rtl">
        <View style={{ flex: 1, direction: 'rtl', backgroundColor: palette.paper }}>
          <AyahMenuHost>
          <Stack screenOptions={stack}>
            <Stack.Screen name="(tabs)" options={{ contentStyle: { backgroundColor: palette.paper } }} />
          </Stack>
          </AyahMenuHost>
          <PictureGrow />
          <ListenHost />
          <ShareSheet />
          <ScenePictures />
          <SaveNotice />
        </View>
      </LocaleProvider>
    </ThemeProvider>
  );
}
