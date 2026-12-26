import { useLocalSearchParams } from 'expo-router';
import { gameOf } from '@shared/play/games';
import HearGame from '@/components/play/HearGame';
import LettersGame from '@/components/play/LettersGame';
import PlantGame from '@/components/play/PlantGame';
import SceneFrame from '@/components/scenes/SceneFrame';
import { dark, ForcePalette } from '@/lib/theme';

const GAME = { hear: HearGame, plant: PlantGame, letters: LettersGame };

export default function PlayScreen() {
  const { game } = useLocalSearchParams<{ game?: string }>();
  const Game = GAME[gameOf(game)?.id ?? 'hear'];
  return <ForcePalette value={dark}><SceneFrame phoneShaped><Game /></SceneFrame></ForcePalette>;
}
