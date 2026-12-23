import { ChevronLeft } from 'lucide-react-native';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import type { Source } from '@/ui/sourceSlot';
import { shamela } from '@shared/sources';
import { num } from '@shared/quran/arabicNumber';
import { BAYQUNIYYA, halfPassages, pagesOf, verseOf, type BayquniyyaVerse, type HadithTerm } from '@shared/hadith/bayquniyya';
import type { Palette } from '@/lib/theme';

const SIZE = 19;

export const bayquniyyaSource = (verses: number[]): Source[] => [{
  line: BAYQUNIYYA.title,
  quotes: [],
  places: [`ص ${pagesOf(verses).map(num).join('، ')}`],
  editions: [BAYQUNIYYA.edition],
  links: [{ label: 'الكتاب في المكتبة الشاملة', url: shamela(BAYQUNIYYA.turath).url }],
}];

export function BayquniyyaLine({ verse, tag, palette, selectable = true }: { verse: BayquniyyaVerse; tag?: string; palette: Palette; selectable?: boolean }) {
  const [first, second] = halfPassages(verse);
  const style = { color: palette.ink, fontSize: SIZE, lineHeight: SIZE * 1.8 };
  return (
    <View accessible style={{ flexDirection: 'row', gap: 8, paddingVertical: 4 }}>
      <Text style={{ width: 24, color: palette.muted, fontSize: 13, paddingTop: 8, textAlign: 'right' }}>{num(verse.n)}</Text>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
          <View style={{ flex: 1 }}><Preserved passage={first} quran={palette.quote} selectable={selectable} style={{ ...style, textAlign: 'right' }} /></View>
          {tag && <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingTop: 8 }}>
            <Text style={{ color: palette.muted, fontSize: 14 }}>{tag}</Text>
            <ChevronLeft size={16} color={palette.muted} />
          </View>}
        </View>
        <Preserved passage={second} quran={palette.quote} selectable={selectable} style={{ ...style, textAlign: 'left' }} />
      </View>
    </View>
  );
}

export function TermName({ term, label = term.name, palette }: { term: HadithTerm; label?: string; palette: Palette }) {
  return <Text accessibilityRole="header" accessibilityLabel={label} style={{ color: palette.ink, fontSize: 19, textAlign: 'right', paddingHorizontal: 4 }}>{term.name}</Text>;
}

export function TermVerses({ term, palette, selectable = true }: { term: HadithTerm; palette: Palette; selectable?: boolean }) {
  return (
    <View style={{ paddingHorizontal: 14, paddingVertical: 8, gap: 2 }}>
      {term.verses.map(n => <BayquniyyaLine key={n} verse={verseOf(n)} palette={palette} selectable={selectable} />)}
    </View>
  );
}

export function TermCard({ term, palette }: { term: HadithTerm; palette: Palette }) {
  return (
    <SharedCard uncapped="home" palette={palette} pad={0} source={bayquniyyaSource(term.verses)} shareLabel={`شارك ${term.name}`} saves={{ kind: 'hadith-term', item: term.name, text: term.name }}
      shareHead={<ShareHead title={term.name} sub={BAYQUNIYYA.title} palette={palette} />}>
      <TermVerses term={term} palette={palette} />
    </SharedCard>
  );
}
