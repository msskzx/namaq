import { markTone } from '@/lib/marks';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import Sheet from '@/ui/Sheet';
import ExternalLink from '@/ui/ExternalLink';
import { BOOKS, ORDER_HELP } from '@shared/quran/surahOrder';
import type { Palette } from '@/lib/theme';
import { LEGEND_SOURCE, MARK_LEGEND } from '@shared/quran/wordMatch';
import { QuranWord } from '@/components/quran/text/AyahFlow';

export type HelpTopic = 'branches' | 'compare' | 'prophets' | 'order';

function Legend({ palette }: { palette: Palette }) {
  return <>
    {MARK_LEGEND.map(item => <Key key={item.kind} word={item.word} band={item.kind === 'plain' ? undefined : markTone(palette, { kind: item.kind })} text={item.ar} palette={palette} />)}
    <Text style={{ color: palette.muted, fontSize: 13 }}>{LEGEND_SOURCE.ar}</Text>
  </>;
}

function Key({ word, band, text, palette }: { word: string; band?: string; text: string; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <QuranWord look={{ color: palette.ink, backgroundColor: band }} place={{ minWidth: 64, textAlign: 'center' }}>{word}</QuranWord>
      <Text style={{ flex: 1, color: palette.ink, fontSize: 15, textAlign: 'right' }}>{text}</Text>
    </View>
  );
}

const TITLES: Record<HelpTopic, string> = { branches: 'قواعد المطابقة', compare: 'كيف نقارن؟', prophets: 'كيف تُقرأ القصة؟', order: 'من أين هذا الكلام؟' };

export default function HelpSheet({ topic, note, onClose, palette }: { topic: HelpTopic | null; note?: string; onClose: () => void; palette: Palette }) {
  const paragraph = { color: palette.ink, fontSize: 15, lineHeight: 25, textAlign: 'right' as const };
  return (
    <Sheet open={!!topic} onClose={onClose} palette={palette}>
      {topic && <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 14 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{TITLES[topic]}</Text>
        {topic === 'order' ? <>
          {ORDER_HELP.map((text, i) => <Text key={i} style={i === ORDER_HELP.length - 1 ? [paragraph, { color: palette.muted }] : paragraph}>{text}</Text>)}
          {Object.values(BOOKS).map(book => <ExternalLink key={book.shamela} url={`https://shamela.ws/book/${book.shamela}`} color={palette.muted} size={paragraph.fontSize} style={[paragraph, { color: palette.muted, textDecorationLine: 'underline' }]}>{book.title}</ExternalLink>)}
        </> : topic === 'prophets' ? <>
          <Text style={paragraph}>كل عمود حدث تحت لون مجموعته، وكل سطر سورة. حجم الدائرة على قدر آيات السورة في الحدث.</Text>
          <Text style={paragraph}>اضغط دائرة لتقرأ آياتها مع مواضع الحدث في السور الأخرى، ومن كل موضع تفتحه في المصحف أو تقارنه بسورة أخرى. وفي المواضع تُلوَّن الكلمات التي جاءت متتابعة في سورة أخرى من مواضع الحدث نفسه.</Text>
          {note && <Text style={[paragraph, { color: palette.muted }]}>{note}</Text>}
        </> : topic === 'branches' ? <>
          <Text style={paragraph}>تجمع كل بطاقة آياتٍ تتشابه ألفاظها، فتراها شجرةً أو مصفوفة. ما جمعته كتب المتشابه يبقى كما ورد فيها، وزر المصادر تحت بطاقته يعرض نص كل كتاب وموضعه. الرمز ∅ يعني كلمة محذوفة.</Text>
          <Text style={paragraph}>العبارات الكثيرة التكرار لا تظهر بطاقاتٍ، لكنك تجدها بالبحث. والنص برواية حفص كما في المصحف.</Text>
          <View style={{ gap: 4, borderTopWidth: 1, borderColor: palette.rule, paddingTop: 10 }}>
            <Legend palette={palette} />
          </View>
        </> : <>
          <Text style={paragraph}>كل صفحة تجمع سورتين، وكل بطاقة تضع آية من كل سورة جنبًا إلى جنب. اختيرت البطاقات لأن الآيتين في المشهد نفسه أو تشتركان في عبارة نادرة، لا لعدد الكلمات المشتركة. اضغط كلمة ملوّنة لتضيء نظيرتها في الآية الأخرى. النص برواية حفص.</Text>
          <View style={{ gap: 4, borderTopWidth: 1, borderColor: palette.rule, paddingTop: 10 }}>
            <Legend palette={palette} />
            {markTone(palette, { kind: 'root' }) && <Key word="بَيَانٌ" band={markTone(palette, { kind: 'root' })} text="من جذر مشترك بلفظ مختلف، وقد يختلف المعنى" palette={palette} />}
          </View>
        </>}
      </ScrollView>}
    </Sheet>
  );
}
