import { router, useLocalSearchParams } from 'expo-router';
import { leaveToCover, pageDrawn } from '@/lib/pictureOpen';
import { goTo } from '@/lib/ways';
import { useBackButton } from './useBackButton';
import { useLater } from './useLater';
import { useOnChange } from './useOnChange';

export function useSceneLeave(drawn = true) {
  const { cover } = useLocalSearchParams<{ cover?: string }>();
  const later = useLater();
  const leave = () => leaveToCover(cover, () => (router.canGoBack() ? router.back() : goTo('/scenes')));
  useOnChange([drawn, cover], () => { if (drawn) later.afterPaint(() => pageDrawn(cover)); });
  useBackButton(leave);
  return leave;
}
