import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { ArrowUpDown } from 'lucide-react-native';
import type { JoinOptions } from '@shared/tarajimGraph';
import { num } from '@shared/quran/arabicNumber';
import { picksOf } from '@shared/quiz/choiceKinds';
import { sentList } from '@shared/quiz/orderList';
import { FILM_SPEEDS } from '@shared/video/hadithFilm';
import { tiesVideoPage, type TiesFilm } from '@shared/video/tiesVideo';
import Button from '@/ui/Button';
import CycleChip from '@/ui/CycleChip';
import IconButton from '@/ui/IconButton';
import LoadingDots from '@/ui/LoadingDots';
import OrderTray from '@/ui/OrderTray';
import { Text } from '@/ui/Text';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { logoUrl } from '@/lib/logo';
import { personName, PROPHET, tiesGraph } from '@/lib/tarajim';
import { HEAD_LOOK } from '@/lib/filmParts';
import { nameTone } from '@/lib/palette';
import { onPicture, UI_FONT, type Palette } from '@/lib/theme';
import { filmOrder, tiesFilm } from '@/lib/tiesFilm';
import VideoSheet from './VideoSheet';

type Made = { film: TiesFilm | null; hides: boolean };
type Speed = (typeof FILM_SPEEDS)[number];

export default function TiesVideo({ picked, options, onClose, palette }: { picked: string[]; options: JoinOptions; onClose: () => void; palette: Palette }) {
  const [order, setOrder] = useState(() => filmOrder(picked));
  const [ordering, setOrdering] = useState(false);
  const [hop, setHop] = useState(options.hop);
  const [speed, setSpeed] = useState<Speed>(1);
  const [made, setMade] = useState<Made | null>(null);
  const ground = onPicture(palette, 'ties');
  const work = useLater();
  useOnChange([order, options, hop, ground], () => {
    setMade(null);
    work.afterPaint(() => {
      const { film, brought } = tiesFilm(order, { ...options, hop }, ground);
      setMade({ film, hides: hop && !film && brought.length > 0 && !!tiesFilm(order, { ...options, hop: false }, ground).film });
    });
  });
  const film = made?.film ?? null;
  const page = useMemo(() => (film && !ordering ? tiesVideoPage({
    film, head: { title: 'شبكة الصلات' }, speed,
    look: { paper: ground.paper, pill: nameTone(ground, 'nameTap'), ink: ground.ink, muted: ground.muted, ...HEAD_LOOK, ui: `"${UI_FONT}"`, logo: logoUrl(ground.ink) },
  }) : null), [film, ordering, speed, ground]);
  const names = useMemo(() => new Map(order.map(slug => [slug, personName(tiesGraph().nodes.get(slug)!)])), [order]);
  const first = order[0] === PROPHET ? 1 : 0;
  const moved = order.slice(first);
  const rows = moved.map((slug, i) => ({ value: String(i + first + 1), labelArabic: names.get(slug)! }));

  const tray = (
    <View style={{ flex: 1, paddingTop: 12 }}>
      <OrderTray pinned question={{ key: order.join(), choices: rows }} picked={undefined} palette={palette} start={sentList(rows.map(row => row.value))} done="اصنع الفيديو"
        header={first ? <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{`أول من يظهر: ${names.get(PROPHET)}`}</Text> : undefined}
        moves="اسحب الاسم إلى مكانه في الظهور"
        onPick={sent => { setOrder([...order.slice(0, first), ...picksOf(sent).map(value => moved[Number(value) - first - 1])]); setOrdering(false); }} />
    </View>
  );
  const tooMany = (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 24 }}>
      <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'center' }}>
        في الرسم أشخاص أكثر مما يتسع له الفيديو بخط مقروء.
      </Text>
      {made?.hides
        ? <Button variant="primary" label="أخفِ من أضافهم الرسم للوصل" onPress={() => setHop(false)} />
        : <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'center' }}>أزل بعضهم من الصفحة ثم أعد المشاركة.</Text>}
    </View>
  );
  const preparing = (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
      <LoadingDots label="جارٍ تجهيز الفيديو" />
      <Text style={{ color: palette.muted, fontSize: 15 }}>جارٍ تجهيز الفيديو</Text>
    </View>
  );
  return <VideoSheet page={page} art="ties" instead={ordering ? tray : !made ? preparing : film ? undefined : tooMany} onClose={onClose} palette={palette} tools={<>
    {moved.length > 1 && <IconButton name="الترتيب" Icon={ArrowUpDown} label="رتّب ظهور الأشخاص" onPress={() => setOrdering(true)} tone="ink" />}
    <CycleChip label={`سرعة الفيديو ${num(speed)}×`} text={`${num(speed)}×`} onPress={() => setSpeed(FILM_SPEEDS[(FILM_SPEEDS.indexOf(speed) + 1) % FILM_SPEEDS.length])} palette={palette} />
  </>} />;
}
