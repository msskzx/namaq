import { useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { CirclePlay } from 'lucide-react-native';
import { DARK_SEA_KEY, DARK_SEA_STEPS, darkSeaWords } from '@shared/quran/scenes/darkSea';
import { Text } from '@/ui/Text';
import { ayahMushafWords } from '@/lib/mushaf';
import { SEA_ART } from '@/lib/theme';
import AyahFlow, { AyahWords } from '../quran/text/AyahFlow';
import SeaArt from './SeaArt';

const COVER_LOOK = 4;
const MOST_OF_SCREEN = 0.6;

export function useSceneWords(layer: string) {
  return useMemo(() => {
    const page = DARK_SEA_STEPS.findIndex(step => step.layer === layer && step.phrase);
    return darkSeaWords(ayahMushafWords).filter(word => word.step === page).map(word => word.text);
  }, [layer]);
}

export default function SeaCover({ place, thumb = false }: { place: string; thumb?: boolean }) {
  const words = useSceneWords('night');
  const look = useSharedValue(COVER_LOOK);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { height: screen } = useWindowDimensions();
  return (
    <View onLayout={event => { const { width, height } = event.nativeEvent.layout; setSize(was => (Math.round(was.width) === Math.round(width) && Math.round(was.height) === Math.round(height) ? was : { width, height })); }}
      style={{ aspectRatio: thumb ? 440 / 248 : 4 / 5, width: '100%', maxHeight: thumb ? undefined : screen * MOST_OF_SCREEN, overflow: 'hidden', backgroundColor: SEA_ART.black }}>
      {size.width > 0 && <SeaArt key={`${size.width}x${size.height}`} look={look} width={size.width} height={size.height} still />}
      <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <LinearGradient id="cover-vig" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.6" stopColor={SEA_ART.black} stopOpacity={0} /><Stop offset="1" stopColor={SEA_ART.black} stopOpacity={0.8} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#cover-vig)" />
      </Svg>
      <AyahFlow menu={DARK_SEA_KEY} color={SEA_ART.gold} style={thumb
        ? { position: 'absolute', right: 14, left: 96, bottom: 6 }
        : { position: 'absolute', right: 16, left: 16, bottom: 44 }}>
        {words.map((word, i) => <AyahWords key={i}>{`${i ? ' ' : ''}${word}`}</AyahWords>)}
      </AyahFlow>
      {thumb ? (
        <View style={{ position: 'absolute', left: 10, bottom: 10, backgroundColor: SEA_ART.backing, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={{ color: SEA_ART.ink, fontSize: 14 }}>{place}</Text>
        </View>
      ) : (
        <View style={{ position: 'absolute', right: 14, left: 14, bottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <CirclePlay size={24} color={SEA_ART.gold} />
            <Text style={{ color: SEA_ART.ink, fontSize: 15 }}>شاهد</Text>
          </View>
          <Text style={{ color: SEA_ART.ink, fontSize: 14 }}>{place}</Text>
        </View>
      )}
    </View>
  );
}
