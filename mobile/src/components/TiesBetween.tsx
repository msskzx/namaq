import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useDrawingWidth } from '@/ui/column';
import { SlidersHorizontal } from 'lucide-react-native';
import { joinAll, type StepKind } from '@shared/tarajimGraph';
import { tieLines } from '@shared/tieLines';
import NameWithClose from '@/ui/NameWithClose';
import { openPerson } from '@/lib/ways';
import TieText from '@/components/TieText';
import { Text } from '@/ui/Text';
import { CardWithRow } from '@/ui/Card';
import CardShare, { ShareHead } from '@/ui/CardShare';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import JustAdded, { ADDED_AFTER } from '@/ui/JustAdded';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import Sheet from '@/ui/Sheet';
import type { DrawingOrText } from '@shared/drawingText';
import DrawingSwap from '@/ui/DrawingSwap';
import { CARD, PAGE_GUTTER, usePalette } from '@/lib/theme';
import { findPerson, tiesGraph, personName, sentenceName, PROPHET } from '@/lib/tarajim';
import TiesChain, { DoubtKey } from '@/components/TiesChain';
import { kindColor } from '@/lib/tieColours';
import { Group } from '@/components/FilterFields';
import Toggle from '@/ui/Toggle';
import TiesVideo from '@/components/TiesVideo';
import { Credit } from '@/components/Credit';

const ABU_BAKR = 'abu-bakr-as-siddiq';
const OPENING = [PROPHET, 'aisha-bint-abi-bakr', 'hafsa-bint-umar', ABU_BAKR, 'umar-ibn-al-khattab'];
export function openingPeople(slugs: string) {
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


export function TiesBetween({ picked, point, added, onFilter, onRemove, onApart }: { picked: string[]; point?: string; added?: string; onFilter: () => void; onRemove: (slug: string) => void; onApart: () => void }) {
  const palette = usePalette();
  const width = useDrawingWidth();
  const [shown, setShown] = useState<DrawingOrText>('drawing');
  const [turnedAway, setTurnedAway] = useState(false);
  const [on, setOn] = useState<string[]>(FAMILY);
  const [hop, setHop] = useState(true);
  const [filtering, setFiltering] = useState(false);
  const [filming, setFilming] = useState(false);
  const companions = on.includes('الصحبة');
  const filtered = !hop || FAMILY.some(label => !on.includes(label));
  const kinds = useMemo(() => SHOWN.filter(group => on.includes(group.label)).flatMap(group => group.kinds), [on]);
  const [lit, setLit] = useState<string[]>([]);
  const options = useMemo(() => ({ kinds, hop }), [kinds, hop]);
  const { nodes, steps, apart } = useMemo(() => joinAll(tiesGraph(), picked, options), [picked, options]);
  const drawn = useMemo(() => nodes.filter(node => !apart.includes(node)), [nodes, apart]);
  const companionsJoin = useMemo(() => !companions && apart.length > 0 && joinAll(tiesGraph(), picked, { kinds: [...kinds, 'companion', 'accompanied'], hop }).apart.length < apart.length, [picked, companions, apart, kinds, hop]);
  const root = [...picked].sort((a, b) => steps.filter(st => st.from === b || st.to === b).length - steps.filter(st => st.from === a || st.to === a).length || (tiesGraph().ties.get(b)?.length ?? 0) - (tiesGraph().ties.get(a)?.length ?? 0) || a.localeCompare(b))[0];
  const choose = (labels: string[], through = hop) => { setOn(labels); setHop(through); setLit([]); onFilter(); };
  const focus = steps.some(step => lit.includes(step.from) && lit.includes(step.to)) ? lit : [];
  const alone = !!added && apart.includes(added);
  const later = useLater();
  useOnChange([alone, added], () => { if (alone) later.after(ADDED_AFTER, onApart); });
  const drawW = width - 2 * PAGE_GUTTER;
  const plain = (slug: string) => sentenceName(tiesGraph().nodes.get(slug)!);
  const lines = useMemo(() => tieLines(tiesGraph(), steps, sentenceName), [steps]);
  const tie = companions || filtered ? 'صلة' : 'قرابة';
  const loose = apart.length > 0 && <View style={{ gap: 8 }}>
    <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`${apart.length === picked.length ? `لا ${tie}${filtered ? '' : ' معروفة'} بينهم` : `من غير ${tie}${filtered ? '' : ' معروفة'} بالباقين`} ${filtered ? 'فيما اخترت من الصلات' : 'بعد'}`}</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: CHIP_ROW_GAP }}>
      {apart.map(slug => <JustAdded key={slug} on={added === slug} corner={CARD.borderRadius} palette={palette}><NameWithClose palette={palette} name={personName(tiesGraph().nodes.get(slug)!)} role="link" onPress={() => openPerson(slug)} onRemove={() => onRemove(slug)}><Text style={{ color: palette.ink, fontSize: 15, fontWeight: '700' }}>{personName(tiesGraph().nodes.get(slug)!)}</Text></NameWithClose></JustAdded>)}
    </View>
  </View>;
  return (
    <>
        {picked.length > 1 && <>
          {lines.length > 0 && <CardWithRow uncapped="home" palette={palette} bleed={shown === 'drawing'} row={<>
            <DrawingSwap value={shown} onChange={next => { setShown(next); setTurnedAway(true); }} />
            <IconButton name="العلاقات" Icon={SlidersHorizontal} label="اختر العلاقات التي تظهر" onPress={() => setFiltering(true)} />
            <CardShare label="شارك الصلة" onVideo={() => setFilming(true)} head={<ShareHead title={picked.map(plain).join(' و')} sub="الصلة بينهم" palette={palette} />} palette={palette}>
              <TieText lines={lines} palette={palette} />
            </CardShare>
          </>}>
            {shown === 'text' && lines.length
              ? <TieText lines={lines} palette={palette} />
              : <TiesChain nodes={drawn} steps={steps} first={root} picked={picked} width={drawW} palette={palette} inCard focus={focus} onFocus={setLit} onRemove={onRemove} point={point} added={added} still={turnedAway} />}
            {loose}
            {shown === 'drawing' && steps.some(step => step.link.disputed) && <DoubtKey palette={palette} />}
            <Credit facts={steps.flatMap(step => (step.via ? [step.link, step.via] : [step.link]))} palette={palette} quotes />
          </CardWithRow>}
          {lines.length === 0 && loose}
          {companionsJoin && <Button variant="plain" label="اعرض ما يجمعهم من الصحبة" onPress={() => choose([...on, 'الصحبة'])} />}
          {lines.length === 0 && <Button variant="plain" Icon={SlidersHorizontal} label="اختر العلاقات التي تظهر" onPress={() => setFiltering(true)} />}
        </>}
      {filming && <TiesVideo picked={picked.filter(slug => !apart.includes(slug))} options={options} onClose={() => setFilming(false)} palette={palette} />}
      <Sheet open={filtering} onClose={() => setFiltering(false)} palette={palette} title="العلاقات التي تظهر">
        <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 16 }}>
          <Group palette={palette}>
            {SHOWN.map(group => (
              <Chip check key={group.label} label={group.label} tint={kindColor(palette, group.kinds[0])} on={on.includes(group.label)} palette={palette}
                onPress={() => choose(on.includes(group.label) ? on.filter(label => label !== group.label) : [...on, group.label])} />
            ))}
          </Group>
          <Toggle on={hop} onChange={next => choose(on, next)} label="أظهر كل صلة عبر شخص واحد" palette={palette} />
        </View>
      </Sheet>
    </>
  );
}
