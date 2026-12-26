import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { DARK_SEA_KEY, DARK_SEA_STEPS, darkSeaWords } from '@shared/quran/scenes/darkSea';
import { Text } from '@/ui/Text';
import { ayahMushafWords } from '@/lib/mushaf';
import { SEA_ART } from '@/lib/theme';
import AyahFlow, { AyahWords } from '../quran/text/AyahFlow';
import SeaArt from './SeaArt';
import { useSceneHeight } from './sceneHeight';
import { usePageWidth } from '@/ui/column';

const COVER_LOOK = 4;

export function useSceneWords(layer: string) {
  return useMemo(() => {
    const page = DARK_SEA_STEPS.findIndex(step => step.layer === layer && step.phrase);
    return darkSeaWords(ayahMushafWords).filter(word => word.step === page).map(word => word.text);
  }, [layer]);
}

export default function SeaCover({ place }: { place?: string }) {
  const words = useSceneWords('night');
  const look = useSharedValue(COVER_LOOK);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const height = useSceneHeight(usePageWidth());
  return (
    <View onLayout={event => { const { width, height: tall } = event.nativeEvent.layout; setSize(was => (Math.round(was.width) === Math.round(width) && Math.round(was.height) === Math.round(tall) ? was : { width, height: tall })); }}
      style={{ width: '100%', height, overflow: 'hidden', backgroundColor: SEA_ART.black }}>
      {size.width > 0 && <SeaArt key={`${size.width}x${size.height}`} look={look} width={size.width} height={size.height} still />}
      <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="cover-vig" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.6" stopColor={SEA_ART.black} stopOpacity={0} /><Stop offset="1" stopColor={SEA_ART.black} stopOpacity={0.8} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#cover-vig)" />
      </Svg>
      {place ? <>
        <AyahFlow menu={DARK_SEA_KEY} color={SEA_ART.gold} style={{ position: 'absolute', right: 16, left: 16, bottom: 44 }}>
          {words.map((word, i) => <AyahWords key={i}>{`${i ? ' ' : ''}${word}`}</AyahWords>)}
        </AyahFlow>
        <Text style={{ position: 'absolute', left: 14, bottom: 12, color: SEA_ART.ink, fontSize: 14 }}>{place}</Text>
      </> : null}
    </View>
  );
}
