import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'books' };

export default function LibraryStack() {
  return <Stack screenOptions={useStackOptions()}>{singularScreens()}</Stack>;
}
