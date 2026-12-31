import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { AppPerson } from '@shared/tarajim';
import { cardNames, nameSayings, type CardName } from '@shared/tarajimNames';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import { Text } from '@/ui/Text';
import Sheet from '@/ui/Sheet';
import Preserved from '@/ui/Preserved';
import QuoteBar from '@/ui/QuoteBar';
import { Credit } from '@/components/Credit';
import { bandTone } from '@/lib/marks';
import { openPersonTitles } from '@/lib/ways';
import type { Palette } from '@/lib/theme';

export const labelOf = (name: CardName) => (name.title && name.facts.some(fact => fact.disputed) ? `${name.name} (على خلاف)` : name.name);

function NameSheet({ name, onClose, palette }: { name?: CardName; onClose: () => void; palette: Palette }) {
  const passages = name ? nameSayings(name) : [];
  return (
    <Sheet open={!!name} onClose={onClose} title={name && labelOf(name)} palette={palette}>
      {name && <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        {passages.map(({ said, lit }, at) => (
          <QuoteBar key={at} palette={palette}>
            <Preserved passage={said} quran={palette.quote} lit={lit} band={bandTone(palette, 'mark')}
              style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
          </QuoteBar>
        ))}
        <Credit facts={name.facts} palette={palette} quotes />
      </ScrollView>}
    </Sheet>
  );
}

export default function NameChips({ person, linked, heading, titlesOnly = false, palette }: { person: AppPerson; linked: boolean; heading?: string; titlesOnly?: boolean; palette: Palette }) {
  const names = useMemo(() => cardNames(person).filter(name => !titlesOnly || name.title), [person, titlesOnly]);
  const [open, setOpen] = useState<CardName | undefined>();
  const [used, setUsed] = useState(false);
  const show = (name: CardName) => { setUsed(true); setOpen(name); };
  if (!names.length) return null;
  return <>
    <View style={{ gap: 6 }}>
      {heading && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{heading}</Text>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: CHIP_ROW_GAP }}>
        {names.map(name => (
          <Chip key={name.key} label={labelOf(name)} on={open?.key === name.key} small palette={palette}
            accessibilityLabel={`${labelOf(name)}، نصه في الكتاب`} onPress={() => (linked ? openPersonTitles(person.slug, name.key) : show(name))} />
        ))}
      </View>
    </View>
    {used && <NameSheet name={open} onClose={() => setOpen(undefined)} palette={palette} />}
  </>;
}
