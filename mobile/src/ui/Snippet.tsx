import type { ReactNode } from 'react';
import { Image, View, type ViewStyle } from 'react-native';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';
import { ON_PICTURE, WELCOME_ART } from '@/lib/palette';
import type { Palette } from '@/lib/theme';

const CORNER = 12;
export const FRAME = 1;
const lit = { borderWidth: 3, borderColor: WELCOME_ART.lit, boxShadow: WELCOME_ART.glow } as const;

export const snippetFrame = (palette: Palette, bare = false) => ({ borderRadius: 16, borderWidth: FRAME, borderColor: bare ? 'transparent' : palette.rule, overflow: 'hidden', backgroundColor: palette.paper }) as const;

export default function Snippet({ label, onPress, width, height, bare, palette, children }: { label: string; onPress: () => void; width: number; height: number; bare?: boolean; palette: Palette; children: ReactNode }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={{ alignSelf: 'center', width: width + 2 * FRAME, height: height + 2 * FRAME, ...snippetFrame(palette, bare) }}>
      {children}
    </Tap>
  );
}

export const LitRing = ({ width, height, style }: { width: number; height: number; style: ViewStyle }) =>
  <View style={{ ...style, width, height, borderRadius: height / 2, ...lit }} />;

export const LitBand = ({ rounded, style }: { rounded: number; style: ViewStyle }) => <View style={{ ...style, borderRadius: rounded }} />;

export const DoorName = ({ label, height, words }: { label: string; height: number; words: number }) =>
  <Text allowFontScaling={false} style={{ color: ON_PICTURE.ink, fontSize: height * 0.23 * words, lineHeight: height * 0.36 * words, fontWeight: '700', textAlign: 'right' }}>{label}</Text>;

export type SnippetDoorProps = { art: HeadArt; label: string; line?: string; width: number; height: number; words?: number; on?: boolean };
export function SnippetDoor({ art, label, line, width, height, words = 1, on = false }: SnippetDoorProps) {
  const edge = on ? lit.borderWidth : 0;
  return (
    <View style={{ width, height, ...(on ? { borderRadius: CORNER, zIndex: 1, ...lit } : null) }}>
      <View style={{ flex: 1, borderRadius: on ? CORNER - edge : 0, overflow: 'hidden', justifyContent: 'center', paddingRight: height * 0.16, backgroundColor: ON_PICTURE.ground }}>
        <Image source={HEAD_ART[art]} accessible={false} fadeDuration={0} style={{ position: 'absolute', bottom: 0, left: 0, width: width - 2 * edge, height: width * HEAD_ART_SHAPE }} />
        <DoorName label={label} height={height} words={words} />
        {line ? <Text allowFontScaling={false} style={{ color: ON_PICTURE.ink, fontSize: height * 0.145, lineHeight: height * 0.27, textAlign: 'right' }}>{line}</Text> : null}
      </View>
    </View>
  );
}
