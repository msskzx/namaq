import { useLocalSearchParams } from 'expo-router';
import { RAHMAN_KEY } from '@shared/quran/scenes/rahman';
import DarkSea from '@/components/DarkSea';
import RahmanScene from '@/components/RahmanScene';
import UmarScene from '@/components/UmarScene';
import CaliphScene from '@/components/CaliphScene';
import { caliphOf } from '@shared/scenes/caliphs';
import { UMAR_KEY } from '@shared/scenes/umar';
import { drawnScene } from '@shared/scenes/drawn';
import DrawnScene from '@/components/DrawnScene';

export default function SceneScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const caliph = caliphOf(id);
  if (caliph) return <CaliphScene key={caliph.key} caliph={caliph} />;
  const drawn = drawnScene(id);
  if (drawn) return <DrawnScene scene={drawn} />;
  return id === RAHMAN_KEY ? <RahmanScene /> : id === UMAR_KEY ? <UmarScene /> : <DarkSea />;
}
