import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { prophetName, type Prophet } from '@shared/quran/prophets';
import type { ToldScene, ToldStory } from '@shared/quran/prophets/told';
import PageTitle from '@/ui/PageTitle';
import { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { sceneName } from './pictures';
import { SceneInText, SceneSheet } from './SceneText';

export default function ProphetText({ prophet, story }: { prophet: Prophet; story: ToldStory }) {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const [others, setOthers] = useState<ToldScene>();
  const [open, setOpen] = useState(false);
  return (
    <>
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom, paddingHorizontal: 16, gap: 26 }}>
        <PageTitle text={`قصة ${prophetName(prophet)}`} />
        {story.scenes.map(scene => <SceneInText key={sceneName(scene)} scene={scene} palette={palette} onOthers={() => { setOthers(scene); setOpen(true); }} />)}
      </ScrollView>
      {others ? <SceneSheet scene={others} only="others" open={open} onClose={() => setOpen(false)} palette={palette} /> : null}
    </>
  );
}
