import { View } from 'react-native';
import { siyarPlace } from '@shared/readerBooks';
import { pageSources } from '@shared/tarajim';
import type { CardName } from '@shared/tarajimNames';
import { inPrintOrder, type TitleEntry, type TitlePassage } from '@shared/titlePage';
import { nameInRing } from '@shared/titleSeals';
import { Credit } from '@/components/Credit';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';
import { openBookPage, openTitleHolders } from '@/lib/ways';
import Card from '@/ui/Card';
import OpenPart from '@/ui/OpenPart';
import Preserved from '@/ui/Preserved';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { NamedSeal } from '@/ui/TitleSeal';
import { labelOf } from './NameChips';

const SEAL = 96;
const SEAL_IN_ROW = 84;

function SealedTitle({ name, size, palette }: { name: CardName; size: number; palette: Palette }) {
  const { title } = name;
  const people = name.shared && title ? { onPress: () => openTitleHolders(title), hint: 'يفتح قائمة من وُصف به' } : undefined;
  return <NamedSeal written={nameInRing(name)} name={labelOf(name)} note={labelOf(name) === name.name ? undefined : 'على خلاف'} open={people} size={size} width={SEAL} palette={palette} />;
}

function BookWords({ passage, palette }: { passage: TitlePassage; palette: Palette }) {
  const { said, lit, sought, fact } = passage;
  const { refs } = fact;
  const inBook = inPrintOrder(refs.filter(each => !each.work));
  const ref = inBook.at(0);
  const source = pageSources(inBook).at(0);
  const read = ref && (() => openBookPage('siyar', siyarPlace(ref.volume, Number(ref.page)), { words: sought }));
  const words = said.map((one, at) => (
    <Preserved key={at} passage={one} quran={palette.quote} lit={lit} band={bandTone(palette, 'mark')}
      style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
  ));
  return (
    <View style={{ gap: 6 }}>
      {read ? <OpenPart onPress={read} hint={`يفتح ${source!.book}`} style={{ gap: 6 }}>{words}</OpenPart> : words}
      {read ? <SourceLine sources={sourcesOf([source!])} label={`${source!.book} ${source!.at}`} small palette={palette} read={{ onPress: read, label: `اقرأ «${lit[0] ?? sought}» في ${source!.book}` }} /> : <Credit facts={[fact]} palette={palette} quotes />}
    </View>
  );
}

export default function TitleEntryCard({ entry: { names, passages }, palette }: { entry: TitleEntry; palette: Palette }) {
  return (
    <Card palette={palette} pad={[0, 16]} style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: 10 }}>
        {names.map(name => <SealedTitle key={name.key} name={name} size={names.length === 1 ? SEAL : SEAL_IN_ROW} palette={palette} />)}
      </View>
      <View style={{ gap: 18 }}>
        {passages.map((passage, at) => <BookWords key={at} passage={passage} palette={palette} />)}
      </View>
    </Card>
  );
}
