import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { inPageRoom } from '@/ui/PageRoom';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'quran' };

export default function QuranStack() {
  return <Stack screenOptions={useStackOptions()} screenLayout={inPageRoom}>{singularScreens()}</Stack>;
}
