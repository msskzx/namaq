import { BookOpenText } from 'lucide-react-native';
import { View } from 'react-native';
import { bookText } from '@shared/bookText';
import { siyarPlace } from '@shared/readerBooks';
import { pageSources } from '@shared/tarajim';
import type { CardName } from '@shared/tarajimNames';
import { inPrintOrder, soughtIn, type TitleEntry, type TitlePassage } from '@shared/titlePage';
import { nameInRing } from '@shared/titleSeals';
import { Credit } from '@/components/Credit';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';
import { openBookPage, openTitleHolders } from '@/lib/ways';
import Card from '@/ui/Card';
import IconButton from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import OpenPart from '@/ui/OpenPart';
import Preserved from '@/ui/Preserved';
import { Text } from '@/ui/Text';
import TitleSeal from '@/ui/TitleSeal';
import { labelOf } from './NameChips';

const SEAL = 96;
const SEAL_IN_ROW = 84;

function SealedTitle({ name, size, palette }: { name: CardName; size: number; palette: Palette }) {
  return (
    <View style={{ width: SEAL, alignItems: 'center', gap: 6 }}>
      <View accessible accessibilityRole="header" accessibilityLabel={labelOf(name)} style={{ alignItems: 'center', gap: 4 }}>
        <TitleSeal written={nameInRing(name)} size={size} palette={palette} />
        {labelOf(name) !== name.name && <Text style={{ color: palette.muted, fontSize: 14 }}>على خلاف</Text>}
      </View>
      {name.shared && name.title && <OpenButton what="قائمتهم" label={`قائمة من وُصف بـ«${name.name}»`} onPress={() => openTitleHolders(name.title!)} />}
    </View>
  );
}

function BookWords({ passage, palette }: { passage: TitlePassage; palette: Palette }) {
  const { said, lit, refs, fact } = passage;
  const sought = soughtIn(passage);
  const ref = refs.find(each => !each.work);
  const source = ref && pageSources(inPrintOrder(refs.filter(each => !each.work)))[0];
  const read = ref && (() => openBookPage('siyar', siyarPlace(ref.volume, Number(ref.page)), { words: sought }));
  const words = said.map((one, at) => (
    <Preserved key={at} passage={one} quran={palette.quote} lit={lit} band={bandTone(palette, 'mark')}
      style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
  ));
  return (
    <View style={{ gap: 6 }}>
      {read ? <OpenPart onPress={read} hint={`يفتح ${source!.book}`} style={{ gap: 6 }}>{words}</OpenPart> : words}
      {read ? (
        <View style={{ flexDirection: 'row' }}>
          <IconButton tone="ink" role="link" Icon={BookOpenText} name={`${source!.book} ${source!.at}`} label={`اقرأ «${sought}» في ${source!.book}`} onPress={read} />
        </View>
      ) : <Credit facts={[{ ...fact, refs, text: bookText(said[0].text) }]} palette={palette} quotes />}
    </View>
  );
}

export default function TitleEntryCard({ entry: { names, passages }, palette }: { entry: TitleEntry; palette: Palette }) {
  const alone = names.length === 1;
  return (
    <Card palette={palette} pad={[0, 16]} style={alone ? { flexDirection: 'row', gap: 14 } : { gap: 10 }}>
      <View style={alone ? undefined : { flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: 10 }}>
        {names.map(name => <SealedTitle key={name.key} name={name} size={alone ? SEAL : SEAL_IN_ROW} palette={palette} />)}
      </View>
      <View style={[{ gap: 18 }, alone && { flex: 1 }]}>
        {passages.map((passage, at) => <BookWords key={at} passage={passage} palette={palette} />)}
      </View>
    </Card>
  );
}
