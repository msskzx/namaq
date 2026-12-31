import type { ReactNode } from 'react';
import { Image, useWindowDimensions, View, type ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import WhenRead from '@/components/WhenRead';
import { FadeEdge } from '@/ui/FadeCut';
import Preserved from '@/ui/Preserved';
import { Moved, type Motion } from '@/ui/StepMove';
import { Text } from '@/ui/Text';
import { WELCOME_ART } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import { CAVE_SOURCE, caveWords } from '@/lib/welcome';

const LAYERS = {
  far: { tall: 1734 / 1224, image: require('../../../assets/welcome/cave-far.webp') },
  floor: { tall: 1, image: require('../../../assets/welcome/cave-floor.webp') },
  rock: { tall: 1, image: require('../../../assets/welcome/cave-rock.webp') },
  frame: { tall: 1, image: require('../../../assets/welcome/cave-frame.webp') },
} as const;
type Layer = keyof typeof LAYERS;
const DEPTHS = Object.keys(LAYERS) as Layer[];

export const CAVE = { tall: 1.446 };
const PICTURE = 1.05;
const OPENING = { x: 0.42, y: 0.49 };
const SHADE = { from: 0.8, over: 0.17 };
const WORDS = { side: 0.035, from: 0.995, size: 0.053, line: 0.1, lines: 3, source: 0.034, bottom: 0.018 };
const SEAM = 2;
const LEAST_SOURCE = 11;

export type CaveMotion = { clock: SharedValue<number>; layers: Record<Layer, Motion>; dark: Motion; words: Motion; shade: Motion };

export function Cave({ width, height, palette, motion }: { width: number; height: number; palette: Palette; motion?: CaveMotion }) {
  const { fontScale } = useWindowDimensions();
  const across = width * PICTURE;
  const piece = (key: string, move: Motion | undefined, style: ViewStyle, children?: ReactNode) => (
    motion && move ? <Moved key={key} clock={motion.clock} motion={move} style={style}>{children}</Moved> : <View key={key} style={style}>{children}</View>
  );
  const shadeTop = across * SHADE.from;
  const fade = across * SHADE.over;
  const source = Math.max(LEAST_SOURCE, width * WORDS.source);
  const ink = { color: WELCOME_ART.words, textAlign: 'right' } as const;
  return (
    <>
      <View style={{ position: 'absolute', left: 0, top: 0, width, height, backgroundColor: WELCOME_ART.cave }} />
      {DEPTHS.map(layer => {
        const { image, tall } = LAYERS[layer];
        const box: ViewStyle = { position: 'absolute', left: (width - across) / 2, top: (width - across) / 2, width: across, height: across * tall, transformOrigin: [across * OPENING.x, across * OPENING.y, 0] };
        return piece(layer, motion?.layers[layer], box, (
          <>
            <Image source={image} accessible={false} fadeDuration={0} style={{ width: across, height: across * tall }} />
            {layer === 'frame' ? <View style={{ position: 'absolute', left: 0, right: 0, top: across - SEAM, height, backgroundColor: WELCOME_ART.cave }} /> : null}
          </>
        ));
      })}
      {motion ? <Moved clock={motion.clock} motion={motion.dark} style={{ position: 'absolute', left: 0, top: 0, width, height, backgroundColor: WELCOME_ART.cave }} /> : null}
      {piece('shade', motion?.shade, { position: 'absolute', left: 0, top: shadeTop, width, height: height - shadeTop }, (
        <>
          <View style={{ height: fade }}><FadeEdge height={fade} palette={palette} tone={WELCOME_ART.cave} /></View>
          <View style={{ flex: 1, backgroundColor: WELCOME_ART.cave }} />
        </>
      ))}
      {piece('words', motion?.words, { position: 'absolute', left: width * WORDS.side, width: width * (1 - 2 * WORDS.side), top: width * WORDS.from, minHeight: height - width * (WORDS.from + WORDS.bottom), justifyContent: 'space-between' }, (
        <>
          <View style={{ minHeight: width * WORDS.line * WORDS.lines }}>
            <WhenRead draw={() => <Preserved passage={caveWords()} quran={WELCOME_ART.words} selectable={false} style={{ ...ink, fontSize: width * WORDS.size / fontScale, lineHeight: width * WORDS.line / fontScale }} />} />
          </View>
          <Text allowFontScaling={false} style={{ ...ink, fontSize: source, lineHeight: source * 1.6 }}>{CAVE_SOURCE}</Text>
        </>
      ))}
    </>
  );
}
