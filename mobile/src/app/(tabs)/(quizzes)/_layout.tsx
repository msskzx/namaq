import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';
import { inPageRoom } from '@/ui/PageRoom';
import { singularScreens } from '@/lib/singularScreens';

export const unstable_settings = { initialRouteName: 'quizzes' };

const QUIZ_PAGES = ['quiz/play', 'quiz/party/[code]'];

export default function QuizzesStack() {
  return (
    <Stack screenOptions={useStackOptions()} screenLayout={inPageRoom}>
      {QUIZ_PAGES.map(name => <Stack.Screen key={name} name={name} options={{ presentation: 'fullScreenModal', gestureEnabled: false }} dangerouslySingular />)}
      {singularScreens()}
    </Stack>
  );
}
