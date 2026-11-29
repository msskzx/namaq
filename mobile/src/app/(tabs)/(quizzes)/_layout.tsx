import { Stack } from 'expo-router';
import { useStackOptions } from '@/lib/stackOptions';

export const unstable_settings = { initialRouteName: 'quizzes' };

export default function QuizzesStack() {
  return <Stack screenOptions={useStackOptions()} />;
}
