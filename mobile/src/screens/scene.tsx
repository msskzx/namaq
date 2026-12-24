import { useLocalSearchParams } from 'expo-router';
import { RAHMAN_KEY } from '@shared/quran/scenes/rahman';
import DarkSea from '@/components/DarkSea';
import RahmanScene from '@/components/RahmanScene';
import UmarScene from '@/components/UmarScene';
import CaliphScene from '@/components/CaliphScene';
import { caliphOf } from '@shared/scenes/caliphs';
import { UMAR_KEY } from '@shared/scenes/umar';
import { findProphet } from '@shared/quran/prophets';
import { toldStory } from '@shared/quran/prophets/told';
import { drawnScene } from '@shared/scenes/drawn';
import DrawnScene from '@/components/DrawnScene';
import ProphetScenes from '@/components/prophets/ProphetScenes';

export default function SceneScreen() {
  const { id, at } = useLocalSearchParams<{ id?: string; at?: string }>();
  const caliph = caliphOf(id);
  if (caliph) return <CaliphScene key={caliph.key} caliph={caliph} />;
  const drawn = drawnScene(id);
  if (drawn) return <DrawnScene scene={drawn} />;
  const prophet = id ? findProphet(id) : undefined;
  const story = toldStory(id);
  if (prophet && story) return <ProphetScenes key={prophet.slug} prophet={prophet} story={story} start={Number(at) || 0} />;
  return id === RAHMAN_KEY ? <RahmanScene /> : id === UMAR_KEY ? <UmarScene /> : <DarkSea />;
}
