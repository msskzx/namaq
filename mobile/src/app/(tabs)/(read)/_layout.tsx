import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'read' };

export default function ReadStack() {
  const options = useStackOptions();
  return (
    <Stack screenOptions={options}>
      <Stack.Screen name="read" options={{ contentStyle: { backgroundColor: options.contentStyle.backgroundColor } }} />
      {singularScreens()}
    </Stack>
  );
}
