import Fold, { FOLD_OVER } from '@/ui/Fold';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import EdgeBar from '@/ui/EdgeBar';
import OpenPart from '@/ui/OpenPart';
import { Text } from '@/ui/Text';
import { CopyWords } from '@/ui/copySlot';
import { washOf, type Palette } from '@/lib/theme';
import type { Sayer } from '@shared/tarajim';

export type QuotePiece = { text: string; name?: boolean; mark?: boolean };

export default function QuoteBar({ pieces = [], by, isnad, tone, palette, size = 18, marked = false, quoted = false, foot, lines, open, children }: {
  pieces?: QuotePiece[]; by?: Sayer; isnad?: string; tone?: string; palette: Palette; size?: number;
  marked?: boolean; quoted?: boolean; foot?: ReactNode;
  lines?: number;
  open?: { onPress: () => void; hint: string };
  children?: ReactNode }) {
  const words = children ?? <Text numberOfLines={lines} style={{ color: marked ? palette.green : palette.ink, fontSize: size, lineHeight: size * 1.7, textAlign: 'right' }}>
    {quoted ? <Text style={{ color: tone ?? palette.ink }}>« </Text> : null}
    {pieces.map((piece, i) => (piece.name ? <Text key={i} style={{ color: palette.ink, fontWeight: '700' }}>{piece.text}</Text>
      : piece.mark ? <Text key={i} style={{ backgroundColor: washOf(palette, 'accentStrong') }}>{piece.text}</Text> : piece.text))}
    {quoted ? <Text style={{ color: tone ?? palette.ink }}> »</Text> : null}
  </Text>;
  const said = pieces.map(piece => piece.text).join('');
  const tappable = (part: ReactNode) => (open ? <OpenPart {...open}>{part}</OpenPart> : part);
  const body = <>
    {by ? <Text style={{ color: tone ?? palette.muted, fontSize: 14, textAlign: 'right' }}>{by}</Text> : null}
    {isnad ? <CopyWords>{isnad}</CopyWords> : null}
    {children ? null : <CopyWords>{quoted ? `«${said}»` : said}</CopyWords>}
    {isnad ? (
      <Fold long={isnad.length > FOLD_OVER} palette={palette}>
        {lines => tappable(<Text numberOfLines={lines} style={{ color: palette.muted, fontSize: 15, lineHeight: 27, textAlign: 'right' }}>{isnad}</Text>)}
      </Fold>
    ) : null}
    {tappable(words)}
    {foot}
  </>;
  return quoted ? <View style={{ gap: 2 }}>{body}</View> : <EdgeBar tone={tone ?? palette.rule}>{body}</EdgeBar>;
}
