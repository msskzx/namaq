import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { usePageWidth } from '@/ui/column';
import { router, useLocalSearchParams } from 'expo-router';
import { Milestone, Plus, SlidersHorizontal } from 'lucide-react-native';
import { genitive, joinAll, stepClause, type StepKind } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import { CardWithRow } from '@/ui/Card';
import Chip from '@/ui/Chip';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import Sheet from '@/ui/Sheet';
import Tabs from '@/ui/Tabs';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { SearchField } from '@/ui/Field';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { findPerson, GRAPH, personName, PROPHET, searchPeople } from '@/lib/tarajim';
import TiesChain, { DoubtKey, kindColor } from '@/components/TiesChain';
import { Group } from '@/components/FilterFields';
import Toggle from '@/ui/Toggle';
import { Credit } from '@/components/Credit';

const ABU_BAKR = 'abu-bakr-as-siddiq';
const OPENING = [PROPHET, 'aisha-bint-abi-bakr', 'hafsa-bint-umar', ABU_BAKR, 'umar-ibn-al-khattab'];
function openingPeople(slugs: string) {
  const given = slugs.split(',').filter(s => findPerson(s));
  if (given.length === 0) return OPENING;
  if (given.length === 1) return given[0] === PROPHET ? [PROPHET, ABU_BAKR] : [given[0], PROPHET];
  return given;
}

const SHOWN: { label: string; kinds: StepKind[] }[] = [
  { label: 'الآباء والأبناء', kinds: ['parent', 'child'] },
  { label: 'الأزواج', kinds: ['spouse'] },
  { label: 'الأختان', kinds: ['inlaw'] },
  { label: 'الإخوة', kinds: ['sibling'] },
  { label: 'أبناء العم والخال', kinds: ['cousin'] },
  { label: 'الصحبة', kinds: ['companion', 'accompanied'] },
];
const FAMILY = SHOWN.filter(group => !group.kinds.includes('companion')).map(group => group.label);

const forName = (named: string) => (named.startsWith('ال') ? `لل${named.slice(2)}` : `لـ${named}`);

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
  const [on, setOn] = useState<string[]>(FAMILY);
  const [hop, setHop] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const companions = on.includes('الصحبة');
  const filtered = !hop || FAMILY.some(label => !on.includes(label));
  const kinds = useMemo(() => SHOWN.filter(group => on.includes(group.label)).flatMap(group => group.kinds), [on]);
  const [lit, setLit] = useState<string[]>([]);
  const { nodes, steps, apart } = useMemo(() => joinAll(GRAPH, picked, { kinds, hop }), [picked, kinds, hop]);
  const drawn = useMemo(() => nodes.filter(node => !apart.includes(node)), [nodes, apart]);
  const companionsJoin = useMemo(() => !companions && apart.length > 0 && joinAll(GRAPH, picked, { kinds: [...kinds, 'companion', 'accompanied'], hop }).apart.length < apart.length, [picked, companions, apart, kinds, hop]);
  const root = [...picked].sort((a, b) => steps.filter(st => st.from === b || st.to === b).length - steps.filter(st => st.from === a || st.to === a).length || (GRAPH.ties.get(b)?.length ?? 0) - (GRAPH.ties.get(a)?.length ?? 0) || a.localeCompare(b))[0];
  const focus = (lit.length === 1 ? drawn.includes(lit[0]) : steps.some(step => lit.includes(step.from) && lit.includes(step.to))) ? lit : [];
  const one = focus.length === 1 && GRAPH.nodes.get(focus[0])!.inApp ? focus[0] : undefined;
  const drawW = Math.min(width - 32 - 30, 480);
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  const name = (slug: string) => personName(GRAPH.nodes.get(slug)!);
  const clauses = steps.map(step => stepClause(GRAPH, step, node => personName(node)));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <PageTitle text="بين عدة أشخاص" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {picked.map(s => (
            <Chip key={s} label={name(s)} on palette={palette} onClear={() => { setPicked(picked.filter(p => p !== s)); setLit([]); }} />
          ))}
          <Chip Icon={Plus} label="أضف" on={false} small palette={palette} onPress={() => setAdding(true)} />
        </View>
        {picked.length < 2 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>اختر شخصين أو أكثر لترى أقرب الصلات بينهم.</Text>}
        {picked.length > 1 && <>
          {apart.length > 0 && (
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>
              {filtered
                ? (apart.length === picked.length ? `لا صلة بين ${apart.map(slug => genitive(name(slug))).join(' و')} فيما اخترت من الصلات.` : `لا صلة ${apart.map(slug => forName(genitive(name(slug)))).join(' و')} فيما اخترت من الصلات.`)
                : apart.length === picked.length ? `لا ${companions ? 'صلة' : 'قرابة'} معروفة بعد بين ${apart.map(slug => genitive(name(slug))).join(' و')} في التراجم المضافة.` : `لا ${companions ? 'صلة' : 'قرابة'} معروفة بعد في التراجم المضافة ${apart.map(slug => forName(genitive(name(slug)))).join(' و')}.`}
            </Text>
          )}
          {companionsJoin && <Button variant="plain" label="اعرض ما يجمعهم من الصحبة" onPress={() => { setOn([...on, 'الصحبة']); setLit([]); }} />}
          {clauses.length === 0 && <Button variant="plain" Icon={SlidersHorizontal} label="اختر الصلات التي تظهر" onPress={() => setFiltering(true)} />}
          {clauses.length > 0 && <Tabs palette={palette} label="كيف تُعرض الصلة" value={shown} onChange={setShown} options={DRAWING_OR_TEXT} />}
          {clauses.length > 0 && <CardWithRow palette={palette} row={<>
            <IconButton name="الصلات" Icon={SlidersHorizontal} label="اختر الصلات التي تظهر" onPress={() => setFiltering(true)} />
            {one && shown === 'drawing' && <IconButton name={GRAPH.nodes.get(one)!.sex === 'FEMALE' ? 'ترجمتها' : 'ترجمته'} Icon={Milestone} label={`افتح ترجمة ${name(one)}`} onPress={() => goTo({ pathname: '/person', params: { slug: one } })} />}
          </>}>
            {shown === 'text' && clauses.length
              ? clauses.map((clause, i) => <Text key={i} style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' }}>{clause}.</Text>)
              : <TiesChain nodes={drawn} steps={steps} first={root} picked={picked} width={drawW} palette={palette} inCard focus={focus} onFocus={setLit} />}
            {shown === 'drawing' && steps.some(step => step.link.disputed) && <DoubtKey palette={palette} />}
            <Credit facts={steps.flatMap(step => (step.via ? [step.link, step.via] : [step.link]))} palette={palette} quotes />
          </CardWithRow>}
        </>}
      </ScrollView>
      <Sheet open={filtering} onClose={() => setFiltering(false)} palette={palette} title="الصلات التي تظهر">
        <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 16 }}>
          <Group title="اعرض" palette={palette}>
            {SHOWN.map(group => (
              <Chip check key={group.label} label={group.label} tint={kindColor(palette, group.kinds[0])} on={on.includes(group.label)} palette={palette}
                onPress={() => { setOn(on.includes(group.label) ? on.filter(label => label !== group.label) : [...on, group.label]); setLit([]); }} />
            ))}
          </Group>
          <Toggle on={hop} onChange={next => { setHop(next); setLit([]); }} label="أظهر كل صلة عبر شخص واحد" palette={palette} />
        </View>
      </Sheet>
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
