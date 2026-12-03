import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { singularScreens } from '@/lib/singularScreens';
import { HIDES_BAR } from '@/lib/tabGroups';

export const unstable_settings = { initialRouteName: 'quizzes' };

export default function QuizzesStack() {
  return (
    <Stack screenOptions={useStackOptions()}>
      {[...HIDES_BAR].map(name => <Stack.Screen key={name} name={name} options={{ presentation: 'fullScreenModal', gestureEnabled: false }} dangerouslySingular />)}
      {singularScreens()}
    </Stack>
  );
}
