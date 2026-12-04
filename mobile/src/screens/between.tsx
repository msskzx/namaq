import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { usePageWidth } from '@/ui/column';
import { router, useLocalSearchParams } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { chainSentence, joining } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import { CardWithRow } from '@/ui/Card';
import Chip from '@/ui/Chip';
import Button from '@/ui/Button';
import Sheet from '@/ui/Sheet';
import Tabs from '@/ui/Tabs';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { SearchField } from '@/ui/Field';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, GRAPH, personName, PROPHET, searchPeople } from '@/lib/tarajim';
import TiesChain from '@/components/TiesChain';
import { Credit } from '@/components/Credit';

const ABU_BAKR = 'abu-bakr-as-siddiq';
const OPENING = [PROPHET, ABU_BAKR, 'umar-ibn-al-khattab'];
function openingPeople(slugs: string) {
  const given = slugs.split(',').filter(s => findPerson(s));
  if (given.length === 0) return OPENING;
  if (given.length === 1) return given[0] === PROPHET ? [PROPHET, ABU_BAKR] : [given[0], PROPHET];
  return given;
}

export default function BetweenScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const width = usePageWidth();
  const { slugs = '' } = useLocalSearchParams<{ slugs?: string }>();
  const [picked, setPicked] = useState(() => openingPeople(slugs));
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState<DrawingOrText>('drawing');
  const { nodes, steps, apart } = useMemo(() => joining(GRAPH, picked), [picked]);
  const drawW = Math.min(width - 32 - 30, 480);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  const name = (slug: string) => personName(GRAPH.nodes.get(slug)!);
  const sentence = steps.length ? chainSentence(GRAPH, steps, node => personName(node)) : '';
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <PageTitle text="بين عدة أشخاص" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {picked.map(s => (
            <Chip key={s} label={name(s)} on palette={palette} onClear={() => setPicked(picked.filter(p => p !== s))} />
          ))}
          <Chip Icon={Plus} label="أضف" on={false} small palette={palette} onPress={() => setAdding(true)} />
        </View>
        {picked.length < 2 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>اختر شخصين أو أكثر لترى أقرب الصلات بينهم.</Text>}
        {picked.length > 1 && <>
          {apart.length > 0 && (
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>
              لا صلة معروفة بعد بين {name(picked[0])} و{apart.map(name).join(' و')} في التراجم المضافة.
            </Text>
          )}
          {sentence ? <Tabs palette={palette} label="كيف تُعرض الصلة" value={shown} onChange={setShown} options={DRAWING_OR_TEXT} /> : null}
          <CardWithRow palette={palette}>
            {shown === 'text' && sentence
              ? <Text style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' }}>{sentence}.</Text>
              : <TiesChain nodes={nodes} steps={steps} first={picked[0]} picked={picked} width={drawW} palette={palette} inCard />}
            <Credit facts={steps.map(step => step.link)} palette={palette} quotes />
          </CardWithRow>
        </>}
      </ScrollView>
      <Sheet open={adding} onClose={() => setAdding(false)} palette={palette} tall>
        <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <SearchField palette={palette} label="ابحث في التراجم" value={query} onChangeText={setQuery} />
        </View>
        <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 16 }}>
          {searchPeople(query).filter(p => !picked.includes(p.slug)).map(p => (
            <Button key={p.slug} variant="plain" label={personName(p)} onPress={() => { setPicked([...picked, p.slug]); setAdding(false); setQuery(''); }} />
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}
