import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { AppPerson } from '@shared/tarajim';
import { cardNames, nameParts, nameSayings, type CardName } from '@shared/tarajimNames';
import { siyarPlace } from '@shared/readerBooks';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import Sheet from '@/ui/Sheet';
import Preserved from '@/ui/Preserved';
import QuoteBar from '@/ui/QuoteBar';
import OpenButton from '@/ui/OpenButton';
import OpenInBook from '@/ui/OpenInBook';
import { Credit } from '@/components/Credit';
import { bandTone } from '@/lib/marks';
import { openTitleHolders } from '@/lib/ways';
import type { Palette } from '@/lib/theme';

const labelOf = (name: CardName) => (name.title && name.facts.some(fact => fact.disputed) ? `${name.name} (على خلاف)` : name.name);

function NameSheet({ name, linked, onClose, palette }: { name?: CardName; linked: boolean; onClose: () => void; palette: Palette }) {
  const first = name?.facts.find(fact => fact.refs.length)?.refs[0];
  const passages = name ? nameSayings(name) : [];
  const title = linked && name?.shared ? name.title : undefined;
  const holders = title ? () => { onClose(); openTitleHolders(title); } : undefined;
  return (
    <Sheet open={!!name} onClose={onClose} title={name && labelOf(name)} palette={palette}>
      {name && <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        {passages.length > 0
          ? passages.map(({ said, lit }, at) => (
            <QuoteBar key={at} palette={palette}>
              <Preserved passage={said} quran={palette.quote} lit={lit} band={bandTone(palette, 'mark')}
                style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
            </QuoteBar>
          ))
          : name.facts.map((fact, at) => <QuoteBar key={at} palette={palette} pieces={[{ text: fact.text }]} />)}
        <Credit facts={name.facts} palette={palette} quotes />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {holders && <OpenButton what="قائمتهم" label={`قائمة من وُصف بـ«${name.name}»`} onPress={holders} />}
          {linked && first && !first.work && <OpenInBook book="siyar" printed={siyarPlace(first.volume, Number(first.page))} words={nameParts(name.facts[0])[0]} onClose={onClose} palette={palette} />}
        </View>
      </ScrollView>}
    </Sheet>
  );
}

export default function NameChips({ person, linked, titlesOnly = false, palette }: { person: AppPerson; linked: boolean; titlesOnly?: boolean; palette: Palette }) {
  const names = useMemo(() => cardNames(person).filter(name => !titlesOnly || name.title), [person, titlesOnly]);
  const [open, setOpen] = useState<CardName | undefined>();
  const [used, setUsed] = useState(false);
  if (!names.length) return null;
  return <>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: CHIP_ROW_GAP }}>
      {names.map(name => (
        <Chip key={name.key} label={labelOf(name)} on={open?.key === name.key} small palette={palette}
          accessibilityLabel={`${labelOf(name)}، نصه في الكتاب`} onPress={() => { setUsed(true); setOpen(name); }} />
      ))}
    </View>
    {used && <NameSheet name={open} linked={linked} onClose={() => setOpen(undefined)} palette={palette} />}
  </>;
}
