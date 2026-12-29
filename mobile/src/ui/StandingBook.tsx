import { Image, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BOOK_ART, type Palette } from '@/lib/theme';
import { Text } from './Text';

const CLOTH = require('../../assets/book-cloth.webp');
const BOOK_SIDE = 27;
const PAGES = { width: 362, height: 22 };
const LEAVES = [[5, 2.4, 356, 2.9], [3, 4.6, 359, 4.3], [6, 6.5, 357, 6.9], [4, 8.7, 360, 8.4], [3, 10.6, 358, 11], [5, 12.8, 360, 12.5], [4, 14.7, 357, 15.1], [6, 16.8, 359, 16.5], [3, 18.7, 358, 19.1], [5, 20.6, 360, 20.4]];

function Pages() {
  return (
    <Svg width={PAGES.width} height={PAGES.height} viewBox="0 0 362 22" style={{ alignSelf: 'center', marginBottom: -1 }}>
      <Path d="M3 1H359Q364 11 360 22H2Q-2 11 3 1Z" fill={BOOK_ART.page} />
      {LEAVES.map(([x, y, toX, toY], i) => <Path key={i} d={`M${x} ${y}L${toX} ${toY}`} stroke={i % 3 === 1 ? BOOK_ART.leafDark : BOOK_ART.leaf} strokeWidth={i % 2 ? 0.7 : 1.1} />)}
    </Svg>
  );
}

const ribbon = { position: 'absolute', top: 0, bottom: 0, width: 6, borderLeftWidth: 1, borderRightWidth: 1, borderColor: BOOK_ART.gold } as const;

export default function StandingBook({ title, by, place, edition, palette }: { title: string; by?: string; place: string[]; edition?: string; palette: Palette }) {
  return (
    <View style={{ paddingHorizontal: BOOK_SIDE }}>
      <View style={{ position: 'absolute', top: PAGES.height, bottom: 0, left: BOOK_SIDE, right: BOOK_SIDE, backgroundColor: BOOK_ART.cloth, borderTopLeftRadius: 10, borderTopRightRadius: 10, boxShadow: BOOK_ART.shadow[palette.scheme] }} />
      <Pages />
      <View style={{ backgroundColor: BOOK_ART.cloth, borderTopLeftRadius: 10, borderTopRightRadius: 10, borderTopWidth: 1, borderColor: BOOK_ART.edge, overflow: 'hidden', paddingHorizontal: 46, paddingTop: 11, paddingBottom: 17 }}>
        <Image source={CLOTH} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: 440, height: 200 }} />
        <View style={{ ...ribbon, left: 22 }} />
        <View style={{ ...ribbon, right: 22 }} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: BOOK_ART.ink, fontSize: 23, lineHeight: 35, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
            <Text style={{ color: BOOK_ART.soft, fontSize: 14.5, lineHeight: 22, textAlign: 'right' }}>{by}</Text>
          </View>
          <View>{place.map(line => <Text key={line} style={{ color: BOOK_ART.soft, fontSize: 15.5, lineHeight: 24, textAlign: 'center' }}>{line}</Text>)}</View>
        </View>
        {edition ? (
          <View style={{ borderTopWidth: 1, borderColor: BOOK_ART.goldFaint, marginTop: 9, paddingTop: 8 }}>
            <Text style={{ color: BOOK_ART.soft, fontSize: 14, lineHeight: 21, textAlign: 'right' }}>{edition}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
