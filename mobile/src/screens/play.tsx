import { Redirect, useLocalSearchParams } from 'expo-router';
import HearGame from '@/components/play/HearGame';
import LettersGame from '@/components/play/LettersGame';
import PlantGame from '@/components/play/PlantGame';
import SceneFrame from '@/components/scenes/SceneFrame';
import { shownGames } from '@/lib/games';
import { dark, ForcePalette } from '@/lib/theme';

const GAME = { hear: HearGame, plant: PlantGame, letters: LettersGame };

export default function PlayScreen() {
  const { game } = useLocalSearchParams<{ game?: string }>();
  const shown = shownGames().find(({ id }) => id === game) ?? shownGames()[0];
  if (!shown) return <Redirect href="/scenes" />;
  const Game = GAME[shown.id];
  return <ForcePalette value={dark}><SceneFrame phoneShaped><Game /></SceneFrame></ForcePalette>;
}
