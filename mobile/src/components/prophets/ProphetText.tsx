import { Fragment, useState } from 'react';
import { ScrollView } from 'react-native';
import type { Prophet } from '@shared/quran/prophets';
import { storyName } from '@/lib/prophets';
import { sceneName, type ToldScene, type ToldStory } from '@shared/quran/prophets/told';
import PageTitle from '@/ui/PageTitle';
import { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useMoreOnScroll } from '@/lib/hooks/useMoreOnScroll';
import { usePalette } from '@/lib/theme';
import { ChapterHeading, SceneInText, SceneSheet } from './SceneText';

const FIRST_SCENES = 2;

export default function ProphetText({ prophet, story }: { prophet: Prophet; story: ToldStory }) {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const more = useMoreOnScroll(story.scenes.length, prophet.slug, { first: FIRST_SCENES });
  const [others, setOthers] = useState<ToldScene>();
  const [open, setOpen] = useState(false);
  return (
    <>
      <ScrollView onLayout={more.onLayout} onContentSizeChange={more.onContentSizeChange} onScroll={event => { onScroll(event); more.onScroll(event); }} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom, paddingHorizontal: 16, gap: 26 }}>
        <PageTitle text={storyName(prophet)} />
        {story.scenes.slice(0, more.shown).map((scene, at) => {
          const heading = story.headings?.find(({ from }) => from === at);
          return (
            <Fragment key={sceneName(scene)}>
              {heading ? <ChapterHeading words={heading.words} palette={palette} /> : null}
              <SceneInText scene={scene} palette={palette} onOthers={() => { setOthers(scene); setOpen(true); }} />
            </Fragment>
          );
        })}
      </ScrollView>
      {others ? <SceneSheet scene={others} only="others" open={open} onClose={() => setOpen(false)} palette={palette} /> : null}
    </>
  );
}
