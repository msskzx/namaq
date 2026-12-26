import type { ReactNode } from 'react';
import { View } from 'react-native';
import { RAHMAN_KEY, RAHMAN_NAME } from '@shared/quran/scenes/rahman';
import { caliphSources } from '@shared/scenes/caliphSources';
import { caliphOf } from '@shared/scenes/caliphs';
import { drawnName, drawnScene } from '@shared/scenes/drawn';
import { RADI, UMAR_KEY, UMAR_NAME } from '@shared/scenes/umar';
import { CaliphCard } from '@/components/CaliphScene';
import { DarkSeaCard, DarkSeaShare, darkSeaName, darkSeaSourceList } from '@/components/DarkSea';
import { DrawnCard, DrawnShare, drawnSourceList } from '@/components/DrawnScene';
import { RahmanCard, RahmanShare, rahmanSourceList } from '@/components/RahmanScene';
import { UmarCard, umarSources } from '@/components/UmarScene';
import type { Palette } from '@/lib/theme';
import type { Source } from '@/ui/sourceSlot';
import { openScene } from '@/lib/ways';
import PictureName from './PictureName';
import SaveButton from '@/ui/SaveButton';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';

type Look = { palette: Palette; width: number; bleed: true; onPress: () => void };

type Listed = { name: string; title: string; sources: Source[]; share?: (palette: Palette) => ReactNode; card: (look: Look) => ReactNode };

export function sceneOf(id: string): Listed {
  const caliph = caliphOf(id);
  if (caliph) return { name: caliph.name, title: `${caliph.name} ${RADI}`, sources: sourcesOf(caliphSources(caliph)), card: (look: Look) => <CaliphCard caliph={caliph} {...look} /> };
  const drawn = drawnScene(id);
  if (drawn) return { name: drawnName(drawn), title: drawnName(drawn), share: (palette: Palette) => <DrawnShare scene={drawn} palette={palette} />, sources: drawnSourceList(drawn), card: (look: Look) => <DrawnCard scene={drawn} {...look} /> };
  if (id === RAHMAN_KEY) return { name: RAHMAN_NAME, title: RAHMAN_NAME, share: () => <RahmanShare />, sources: rahmanSourceList(), card: (look: Look) => <RahmanCard {...look} /> };
  if (id === UMAR_KEY) return { name: UMAR_NAME, title: `${UMAR_NAME} ${RADI}`, sources: sourcesOf(umarSources()), card: (look: Look) => <UmarCard {...look} /> };
  return { name: darkSeaName(), title: darkSeaName(), share: (palette: Palette) => <DarkSeaShare palette={palette} />, sources: darkSeaSourceList(), card: ({ palette, bleed, onPress }: Look) => <DarkSeaCard palette={palette} bleed={bleed} onPress={onPress} /> };
}

export default function SceneCard({ id, palette, width }: { id: string; palette: Palette; width: number }) {
  const { title, sources, share, card } = sceneOf(id);
  return (
    <View style={{ gap: 6 }}>
      <PictureName name={title}>{card({ palette, width, bleed: true, onPress: () => openScene(id) })}</PictureName>
      <View style={{ flexDirection: 'row', gap: 8 }}><SaveButton saves={{ kind: 'mashahid', item: id, text: `من المشاهد · ${title}` }} />{share?.(palette)}</View>
      <SourceLine sources={sources} palette={palette} />
    </View>
  );
}
