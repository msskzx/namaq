import { ScrollView, View } from 'react-native';
import { ArrowLeft, Rows3, MoonStar, UsersRound } from 'lucide-react-native';
import { AYAT_ORDER, ORDER_VIEWS } from '@shared/quran/orderViews';
import { JibrilReview, OrderScholar } from '@/components/OrderSayings';
import { SECTION_LINE } from '@/lib/sectionLines';
import { back, openBookPage } from '@/lib/ways';
import Button from '@/ui/Button';
import PageHead from '@/ui/PageHead';
import Parted from '@/ui/Parted';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import PostHead from '@/ui/PostHead';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';

const CHAPTER = '1:216';

// see docs/plans/quran-order-sources.md
export default function OrderViewsScreen() {
  const { palette, onScroll, atHead } = usePicturePage('order');
  const bottom = useTabBarSpace();
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom, gap: 18 }}>
        <PageHead art="order" title="ترتيب السور" line={SECTION_LINE.order} palette={palette} />
        <View>
          <PostHead Icon={MoonStar} title="جبريل والقرآن في رمضان" palette={palette} />
          <JibrilReview palette={palette} />
        </View>
        <Parted>
          <PostHead Icon={Rows3} title="ترتيب الآيات داخل السورة" palette={palette} />
          <OrderScholar saying={AYAT_ORDER} palette={palette} />
        </Parted>
        <Parted gap={14}>
          <PostHead Icon={UsersRound} title="أقوال العلماء في ترتيب السور" palette={palette} />
          {ORDER_VIEWS.map((view, at) => (
            <Parted key={view.id} line={at > 0} gap={14}>
              <View style={{ gap: 2 }}>
                <Text accessibilityRole="header" style={{ color: palette.amber, fontSize: 20, lineHeight: 32, fontWeight: '700', textAlign: 'right' }}>{view.title}</Text>
                <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{view.means}</Text>
              </View>
              {view.sayings.map(saying => <OrderScholar key={saying.name} saying={saying} palette={palette} />)}
            </Parted>
          ))}
        </Parted>
        <View style={{ flexDirection: 'row' }}><Button variant="plain" Icon={ArrowLeft} label="اقرأ الباب كله في الإتقان" onPress={() => openBookPage('itqan', CHAPTER)} /></View>
      </ScrollView>
    </PicturePage>
  );
}
