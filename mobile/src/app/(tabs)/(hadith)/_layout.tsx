import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { inPageRoom } from '@/ui/PageRoom';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'hadith' };

export default function HadithStack() {
  return <Stack screenOptions={useStackOptions()} screenLayout={inPageRoom}>{singularScreens()}</Stack>;
}
