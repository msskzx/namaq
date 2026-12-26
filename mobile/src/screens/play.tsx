import { useLocalSearchParams } from 'expo-router';
import { gameOf } from '@shared/play/games';
import HearGame from '@/components/play/HearGame';
import PlantGame from '@/components/play/PlantGame';
import SceneFrame from '@/components/scenes/SceneFrame';
import { dark, ForcePalette } from '@/lib/theme';

export default function PlayScreen() {
  const { game } = useLocalSearchParams<{ game?: string }>();
  return <ForcePalette value={dark}><SceneFrame phoneShaped>{gameOf(game)?.id === 'plant' ? <PlantGame /> : <HearGame />}</SceneFrame></ForcePalette>;
}
