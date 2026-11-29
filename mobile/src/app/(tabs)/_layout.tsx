import { Tabs } from 'expo-router/js-tabs';
import TabBar from '@/ui/TabBar';
import { noteTab } from '@/lib/ways';

export default function TabsLayout() {
  return (
    <Tabs tabBar={props => <TabBar {...props} />} backBehavior="history" screenOptions={{ headerShown: false }}
      screenListeners={({ route }) => ({ focus: () => noteTab(route.name) })}>
      <Tabs.Screen name="(home)" />
      <Tabs.Screen name="(read)" />
      <Tabs.Screen name="(quizzes)" />
      <Tabs.Screen name="(hadith)" />
      <Tabs.Screen name="(tarajim)" />
      <Tabs.Screen name="(library)" />
      <Tabs.Screen name="(quran)" />
    </Tabs>
  );
}
