import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import ChapterScene from '@/components/stories/ChapterScene';
import type { Palette } from '@/lib/theme';
import { FadeEdge } from '@/ui/FadeCut';
import { usePageWidth } from '@/ui/column';

const SCREEN_SHARE = 0.5;

export default function PictureTitle({ chapter, shape, inset, palette, children }: { chapter: string; shape: number; inset: number; palette: Palette; children: ReactNode }) {
  const width = usePageWidth();
  const { height: screen } = useWindowDimensions();
  const height = Math.round(Math.min(width / shape, screen * SCREEN_SHARE));
  return (
    <View style={{ height, justifyContent: 'flex-end', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}><ChapterScene chapter={chapter} /></View>
      <FadeEdge height={height * 0.75} palette={palette} tone={palette.paper} />
      <FadeEdge height={height * 0.5} palette={palette} tone={palette.paper} />
      <View style={{ paddingHorizontal: inset }}>{children}</View>
    </View>
  );
}
