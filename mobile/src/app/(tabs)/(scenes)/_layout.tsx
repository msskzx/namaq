import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'scenes' };

export default function ScenesStack() {
  return <Stack screenOptions={useStackOptions()}>{singularScreens()}</Stack>;
}
