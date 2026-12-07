import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'read' };

export default function ReadStack() {
  return <Stack screenOptions={useStackOptions()}>{singularScreens()}</Stack>;
}
