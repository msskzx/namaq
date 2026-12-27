import { useState } from 'react';
import { View } from 'react-native';
import type { DrawnScene } from '@shared/scenes/drawn';
import { LIVE_SHOTS } from '@shared/scenes/live';
import { HEIGHT, WIDTH } from '@shared/scenes/live/pen';
import { dark, DRAWN_ART, light, veilTone } from '@/lib/theme';
import { refLines } from '@/ui/CardShare';
import type { Source } from '@/ui/sourceSlot';
import { Text } from '@/ui/Text';
import { ShareBrand } from '../SharePages';
import { DRAWN_ASSETS } from './drawn';
import DrawnWords from './DrawnWords';
import { SceneSize, useSceneSize } from './SceneFrame';
import { quietInk } from './SceneMeanings';
import StillArt from './StillArt';
import Veil from './Veil';

const nothing = () => {};

function Foot({ scene, page, sources, onTall }: { scene: DrawnScene; page: number; sources: Source[]; onTall: (height: number) => void }) {
  const { darkInk } = scene.pages[page];
  const palette = darkInk ? light : dark;
  const ink = darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark;
  return (
    <View onLayout={event => onTall(event.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 28, paddingTop: 10, paddingBottom: 24, flexDirection: 'row', alignItems: 'flex-end', gap: 20 }}>
      <View style={{ flex: 1 }}>
        {refLines(sources).map((line, i) => (
          <Text key={line} style={{ color: i ? quietInk(darkInk) : ink, fontSize: i ? 15 : 18, lineHeight: i ? 25 : 30, textAlign: 'right', writingDirection: 'rtl' }}>{line}</Text>
        ))}
      </View>
      <ShareBrand palette={{ ...palette, ink }} />
    </View>
  );
}

export function usePictureSize() {
  const { width: screen, height } = useSceneSize();
  const width = Math.round(height * WIDTH / HEIGHT);
  return { width, height, words: Math.min(screen, width) };
}

export default function DrawnPicture({ scene, page, sources, onDrawn, onMoved }: { scene: DrawnScene; page: number; sources?: Source[]; onDrawn: () => void; onMoved: () => void }) {
  const { width, height, words } = usePictureSize();
  const { darkInk } = scene.pages[page];
  const palette = darkInk ? light : dark;
  const [foot, setFoot] = useState(0);
  return (
    <View style={{ width, height, overflow: 'hidden', direction: 'rtl', backgroundColor: darkInk ? DRAWN_ART.cream : DRAWN_ART.black }}>
      <StillArt assets={DRAWN_ASSETS[scene.id]} shot={LIVE_SHOTS[scene.id][page]} page={page} width={width} height={height} onDrawn={onDrawn} />
      {sources && foot ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: foot }}><Veil tone={veilTone(scene.pages[page])} palette={palette} foot /></View> : null}
      <SceneSize width={words}>
        <DrawnWords key={page} scene={scene} index={page} height={height} palette={palette} beside={(width - words) / 2} cited={false} onLayout={onMoved} onOpen={nothing} />
      </SceneSize>
      {sources ? <Foot scene={scene} page={page} sources={sources} onTall={tall => { setFoot(tall); onMoved(); }} /> : null}
    </View>
  );
}
