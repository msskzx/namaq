import { Fragment, useMemo } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import PostHead from '@/ui/PostHead';
import QuoteBar from '@/ui/QuoteBar';
import FactCells from '@/ui/FactCells';
import { CardWithRow } from '@/ui/Card';
import type { Source } from '@/ui/sourceSlot';
import answers from '@shared/data/quran/mutashabihAnswers';
import { cardAnswers, type CardAnswer } from '@shared/quran/mutashabih/bookAnswer';
import { TAGS, type Group, type Tag } from '@shared/quran/mutashabih/types';
import { connectionTone } from '@shared/quran/mutashabih/connections';
import { Tap } from '@/ui/Tap';
import { MIN_TAP } from '@/ui/tapSize';
import { Check } from 'lucide-react-native';
import { hereTones } from '@/lib/marks';
import { HERE_EDGE } from '@/ui/hereRow';
import { counted, num } from '@shared/quran/arabicNumber';
import { openBookPage } from '@/lib/ways';
import { toneColor, washOf, type Palette } from '@/lib/theme';
import DifferenceWords from './quran/text/DifferenceWords';
import Preserved from '@/ui/Preserved';
import { FEATURE_ICON } from './featureIcons';
import { useLinked } from '@/lib/linksOff';

const booksCount = (count: number) => (count === 1 ? 'كتاب واحد' : counted(count, ['كتاب', 'كتابان', 'كتب', 'كتابًا']));
const pageName = (answer: CardAnswer) => { const [part, page] = answer.page.split(':').map(Number); return answer.book === 'K' ? `ص ${num(page)}` : `ج ${num(part)} ص ${num(page)}`; };

export type KindSwitch = { selected: Tag[]; onToggle: (tag: Tag) => void };

function wordsOf(group: Group, tag: Tag) {
  const words = group.words?.[tag];
  return words ?? group.examples?.[tag] ?? (group.tags.length === 1 ? group.detail : undefined);
}

function KindRows({ group, kinds, palette }: { group: Group; kinds: KindSwitch; palette: Palette }) {
  return (
    <View>
      {group.tags.map((tag, at) => {
        const on = kinds.selected.includes(tag);
        const words = wordsOf(group, tag);
        const tone = toneColor(palette, connectionTone(tag));
        return (
          <Tap key={tag} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={`اربط مواضع ${TAGS[tag].ar}`} onPress={() => kinds.onToggle(tag)}
            style={({ pressed }) => ({ flexDirection: 'row', minHeight: MIN_TAP, opacity: pressed ? 0.7 : 1, alignItems: 'center', gap: 12, paddingVertical: 6, paddingLeft: 12, paddingRight: 12 - HERE_EDGE, borderRightWidth: HERE_EDGE,
              borderRightColor: on ? tone : 'transparent', backgroundColor: on ? hereTones(palette).band : 'transparent',
              borderTopWidth: at ? 1 : 0, borderTopColor: washOf(palette, 'rule') })}>
            <Text style={{ width: 112, color: on ? palette.ink : palette.muted, fontSize: 16, textAlign: 'right' }}>{TAGS[tag].ar}</Text>
            <View style={{ flex: 1, alignItems: 'center' }}>
              {!words ? <Text style={{ color: palette.accent, fontSize: 17 }}>—</Text>
                : typeof words === 'string' ? <Text style={{ color: palette.accent, fontSize: 17, textAlign: 'center' }}>{words}</Text>
                : <DifferenceWords words={words} color={palette.accent} fontSize={20} />}
            </View>
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? tone : palette.muted, backgroundColor: on ? tone : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {on && <Check size={14} strokeWidth={3} color={palette.onTint} />}
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

function Differences({ group, palette }: { group: Group; palette: Palette }) {
  const shown = group.tags.flatMap(tag => {
    const words = group.words?.[tag];
    const example = group.examples?.[tag] ?? (group.tags.length === 1 && !words ? group.detail : undefined);
    return words ? [<DifferenceWords key={tag} words={words} color={palette.accent} fontSize={20} />]
      : example ? [<Text key={tag} style={{ color: palette.accent, fontSize: 17 }}>{example}</Text>] : [];
  });
  if (!shown.length) return null;
  return <View style={{ alignItems: 'center', gap: 4 }}>{shown}</View>;
}

export function MutashabihCells({ group, kinds, palette }: { group: Group; kinds?: KindSwitch; palette: Palette }) {
  const books = new Set(group.citations.map(citation => citation.book.split('،')[0])).size;
  return (
    <View style={{ direction: 'rtl', gap: 8 }}>
      <FactCells open palette={palette} cells={[
        { key: 'places', label: 'مواضعه', readings: [{ value: num(group.places.length) }] },
        ...(group.tags.length && !kinds ? [{ key: 'kinds', label: 'الفرق', readings: group.tags.map(tag => ({ value: TAGS[tag].ar })) }] : []),
        { key: 'books', label: 'ذكرته', readings: [{ value: booksCount(books) }] },
      ]} />
      {kinds ? <KindRows group={group} kinds={kinds} palette={palette} /> : <Differences group={group} palette={palette} />}
    </View>
  );
}

export function MutashabihKinds({ group, kinds, palette }: { group: Group; kinds: KindSwitch; palette: Palette }) {
  return (
    <View style={{ direction: 'rtl', paddingVertical: 8 }}>
      <KindRows group={group} kinds={kinds} palette={palette} />
    </View>
  );
}

export function BookAnswers({ group, palette }: { group: Group; palette: Palette }) {
  const linked = useLinked();
  const shown = useMemo(() => cardAnswers(group.citations, answers), [group]);
  if (!shown.length) return null;
  const source: Source[] = shown.map(answer => ({ line: answer.title, quotes: [{ text: '', cite: pageName(answer) }] }));
  return (
    <View style={{ gap: 4, paddingTop: 18 }}>
      <PostHead Icon={FEATURE_ICON.trees} title="لماذا؟" sub="عند أهل المتشابه، بلفظهم" palette={palette} />
      <CardWithRow palette={palette} pad={[10, 14]} gap={12} source={source}>
        {shown.map((answer, at) => (
          <Fragment key={answer.id}>
            {at > 0 && <View style={{ height: 1, backgroundColor: washOf(palette, 'rule') }} />}
            <QuoteBar palette={palette} foot={
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text style={{ flexShrink: 1, color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${answer.name}، ${answer.title}، ${pageName(answer)}`}</Text>
                {answer.cut && linked && <Button variant="plain" label="اقرأ الباقي" accessibilityLabel={`اقرأ كلام ${answer.name} كاملًا في ${answer.title}`} onPress={() => openBookPage(answer.reader, answer.page)} />}
              </View>}>
              <Preserved passage={answer.passage} quran={palette.quote} style={{ color: palette.ink, fontSize: 17, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' }} />
            </QuoteBar>
          </Fragment>
        ))}
      </CardWithRow>
    </View>
  );
}
