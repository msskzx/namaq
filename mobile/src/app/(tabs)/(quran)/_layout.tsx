import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'quran' };

export default function QuranStack() {
  return <Stack screenOptions={useStackOptions()}>{singularScreens()}</Stack>;
}
