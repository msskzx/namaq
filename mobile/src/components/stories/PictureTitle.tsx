import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import ChapterScene from '@/components/stories/ChapterScene';
import type { Palette } from '@/lib/theme';
import PictureHead from '@/ui/PictureHead';
import { useTopBarSpace } from '@/ui/TopBar';
import { usePageWidth } from '@/ui/column';

const SCREEN_SHARE = 0.5;

export default function PictureTitle({ chapter, shape, inset, palette, children }: { chapter: string; shape: number; inset: number; palette: Palette; children: ReactNode }) {
  const width = usePageWidth();
  const top = useTopBarSpace();
  const { height: screen } = useWindowDimensions();
  return <PictureHead picture={<ChapterScene chapter={chapter} />} height={Math.round(Math.min(width / shape, screen * SCREEN_SHARE)) + top} top={top} inset={inset} palette={palette}>{children}</PictureHead>;
}
