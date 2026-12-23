import { Fragment, useMemo } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import PostHead from '@/ui/PostHead';
import QuoteBar from '@/ui/QuoteBar';
import FactCells from '@/ui/FactCells';
import { CardWithRow } from '@/ui/Card';
import type { Source } from '@/ui/sourceSlot';
import type { CardAnswer } from '@shared/quran/mutashabih/bookAnswer';
import { mutashabihAnswers } from '@shared/quran/mutashabih/answerText';
import type { Group } from '@shared/quran/mutashabih/types';
import { counted, num } from '@shared/quran/arabicNumber';
import { openBookPage } from '@/lib/ways';
import { washOf, type Palette } from '@/lib/theme';
import Preserved from '@/ui/Preserved';
import { FEATURE_ICON } from './featureIcons';
import { useLinked } from '@/lib/linksOff';

const booksCount = (count: number) => (count === 1 ? 'كتاب واحد' : counted(count, ['كتاب', 'كتابان', 'كتب', 'كتابًا']));
const pageName = (answer: CardAnswer) => { const [part, page] = answer.page.split(':').map(Number); return answer.book === 'K' ? `ص ${num(page)}` : `ج ${num(part)} ص ${num(page)}`; };

export function MutashabihCells({ group, palette }: { group: Group; palette: Palette }) {
  const books = new Set(group.citations.map(citation => citation.book.split('،')[0])).size;
  return (
    <View style={{ direction: 'rtl', gap: 8 }}>
      <FactCells open palette={palette} cells={[
        { key: 'places', label: 'مواضعه', readings: [{ value: num(group.places.length) }] },
        { key: 'books', label: 'ذكرته', readings: [{ value: booksCount(books) }] },
      ]} />
    </View>
  );
}

export function BookAnswers({ group, palette }: { group: Group; palette: Palette }) {
  const linked = useLinked();
  const shown = useMemo(() => mutashabihAnswers(group.citations), [group]);
  if (!shown.length) return null;
  const source: Source[] = shown.map(answer => ({ line: answer.title, quotes: [{ text: '', cite: pageName(answer) }] }));
  return (
    <View style={{ gap: 4, paddingTop: 18 }}>
      <PostHead Icon={FEATURE_ICON.trees} title="لماذا؟" sub="عند أهل المتشابه، بلفظهم" palette={palette} />
      <CardWithRow uncapped="home" palette={palette} pad={[10, 14]} gap={12} source={source}>
        {shown.map((answer, at) => (
          <Fragment key={answer.id}>
            {at > 0 && <View style={{ height: 1, backgroundColor: washOf(palette, 'rule') }} />}
            <QuoteBar palette={palette} foot={
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text style={{ flexShrink: 1, color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${answer.name}، ${answer.title}، ${pageName(answer)}`}</Text>
                {answer.cut && linked && <Button variant="plain" label="اقرأ الباقي" accessibilityLabel={`اقرأ كلام ${answer.name} كاملًا في ${answer.title}`} onPress={() => openBookPage(answer.reader, answer.page, answer.aim)} />}
              </View>}>
              <Preserved passage={answer.passage} quran={palette.quote} style={{ color: palette.ink, fontSize: 17, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' }} />
            </QuoteBar>
          </Fragment>
        ))}
      </CardWithRow>
    </View>
  );
}
