import { useLocalSearchParams } from 'expo-router';
import { RAHMAN_KEY } from '@shared/quran/scenes/rahman';
import DarkSea from '@/components/DarkSea';
import RahmanScene from '@/components/RahmanScene';
import UmarScene from '@/components/UmarScene';
import CaliphScene from '@/components/CaliphScene';
import { caliphOf } from '@shared/scenes/caliphs';
import { UMAR_KEY } from '@shared/scenes/umar';
import { toldPage } from '@shared/quran/prophets/told';
import { drawnScene } from '@shared/scenes/drawn';
import { noteSceneOpened } from '@/lib/scenes';
import { useSceneRecitation } from '@/lib/hooks/useSceneRecitation';
import { useOnChange } from '@/lib/hooks/useOnChange';
import DrawnScene from '@/components/DrawnScene';
import ProphetScenes from '@/components/prophets/ProphetScenes';

export default function SceneScreen() {
  const { id, prophet, at } = useLocalSearchParams<{ id?: string; prophet?: string; at?: string }>();
  useSceneRecitation();
  useOnChange([id], () => { if (id) noteSceneOpened(id); });
  const told = toldPage(prophet);
  if (told) return <ProphetScenes key={told.prophet.slug} {...told} start={Number(at) || 0} />;
  const caliph = caliphOf(id);
  if (caliph) return <CaliphScene key={caliph.key} caliph={caliph} />;
  const drawn = drawnScene(id);
  if (drawn) return <DrawnScene scene={drawn} />;
  return id === RAHMAN_KEY ? <RahmanScene /> : id === UMAR_KEY ? <UmarScene /> : <DarkSea />;
}
