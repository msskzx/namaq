import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { inPageRoom } from '@/ui/PageRoom';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'books' };

export default function LibraryStack() {
  return <Stack screenOptions={useStackOptions()} screenLayout={inPageRoom}>{singularScreens()}</Stack>;
}
