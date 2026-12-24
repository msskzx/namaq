import { View } from 'react-native';
import { RAHMAN_KEY, RAHMAN_NAME } from '@shared/quran/scenes/rahman';
import { caliphSources } from '@shared/scenes/caliphSources';
import { caliphOf } from '@shared/scenes/caliphs';
import { drawnName, drawnScene } from '@shared/scenes/drawn';
import { UMAR_KEY, UMAR_NAME } from '@shared/scenes/umar';
import { CaliphCard } from '@/components/CaliphScene';
import { DarkSeaCard, darkSeaName, darkSeaSourceList } from '@/components/DarkSea';
import { DrawnCard, drawnSourceList } from '@/components/DrawnScene';
import { RahmanCard, rahmanSourceList } from '@/components/RahmanScene';
import { UmarCard, umarSources } from '@/components/UmarScene';
import type { Palette } from '@/lib/theme';
import { pushPage } from '@/lib/ways';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';

type Look = { palette: Palette; width: number; bleed: true; onPress: () => void };

export const openScene = (id: string) => pushPage({ pathname: '/scene', params: { id } });

export function sceneOf(id: string) {
  const caliph = caliphOf(id);
  if (caliph) return { name: caliph.name, sources: sourcesOf(caliphSources(caliph)), card: (look: Look) => <CaliphCard caliph={caliph} {...look} /> };
  const drawn = drawnScene(id);
  if (drawn) return { name: drawnName(drawn), sources: drawnSourceList(drawn), card: (look: Look) => <DrawnCard scene={drawn} {...look} /> };
  if (id === RAHMAN_KEY) return { name: RAHMAN_NAME, sources: rahmanSourceList(), card: (look: Look) => <RahmanCard {...look} /> };
  if (id === UMAR_KEY) return { name: UMAR_NAME, sources: sourcesOf(umarSources()), card: (look: Look) => <UmarCard {...look} /> };
  return { name: darkSeaName(), sources: darkSeaSourceList(), card: ({ palette, bleed, onPress }: Look) => <DarkSeaCard palette={palette} bleed={bleed} onPress={onPress} /> };
}

export default function SceneCard({ id, palette, width }: { id: string; palette: Palette; width: number }) {
  const { sources, card } = sceneOf(id);
  return (
    <View style={{ gap: 6 }}>
      {card({ palette, width, bleed: true, onPress: () => openScene(id) })}
      <SourceLine sources={sources} palette={palette} />
    </View>
  );
}
