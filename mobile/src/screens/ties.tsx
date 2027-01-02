import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useDrawingWidth } from '@/ui/column';
import { router, useLocalSearchParams } from 'expo-router';
import type { Tie } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import { CardWithRow } from '@/ui/Card';
import CardShare, { ShareHead } from '@/ui/CardShare';
import SaveButton from '@/ui/SaveButton';
import { Milestone, Network, Plus, Trash2 } from 'lucide-react-native';
import { PAGE_GUTTER } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openPerson, openBattle } from '@/lib/ways';
import { battleOf } from '@/lib/battles';
import { findPerson, tiesGraph, ofName, personName, sentenceName, unvowelled } from '@/lib/tarajim';
import TiesRing, { TieSheet, tiesOf } from '@/components/TiesRing';
import { Credit } from '@/components/Credit';
import NameChips from '@/components/tarajim/NameChips';
import PersonPickerSheet from '@/components/PersonPickerSheet';
import { TiesBetween, openingPeople } from '@/components/TiesBetween';
import { GuideDot } from '@/components/HubGuide';
import { finishStep, useGuiding } from '@/lib/guides';
import { useGuidePress } from '@/lib/hooks/useGuidePress';

const QUICK_TO_CLEAR = 2;
const ACTIONS_GAP = 16;

export default function TiesScreen() {
  const { palette, onScroll, atHead } = usePicturePage('ties');
  const bottom = useTabBarSpace();
  const width = useDrawingWidth();
  const { slug = '', slugs } = useLocalSearchParams<{ slug?: string; slugs?: string }>();
  const guided = useGuiding('between');
  const [picked, setPicked] = useState<string[]>(() => (findPerson(slug) ? [slug] : guided ? [] : openingPeople(slugs ?? '')));
  const [trail, setTrail] = useState<string[]>(() => (picked.length === 1 ? picked : []));
  const [adding, setAdding] = useState(false);
  const [shown, setShown] = useState<Tie | undefined>();
  useGuidePress('between', picked.length);
  const at = picked.length === 1 ? picked[0] : undefined;
  const person = at ? findPerson(at) : undefined;
  const groups = useMemo(() => (at ? tiesOf(at) : []), [at]);
  const walk = (next: string[]) => { setTrail(next); setPicked(next.slice(-1)); };
  const pick = (next: string[]) => { if (next.length > picked.length && next.length > 1) finishStep('between'); setPicked(next); setTrail(next.length === 1 ? next : []); };
  const back = () => (at && trail.length > 1 ? walk(trail.slice(0, -1)) : router.canGoBack() ? router.back() : goTo('/tarajim'));
  const go = (to: string) => walk([...trail, to]);
  const name = (s: string) => personName(tiesGraph().nodes.get(s)!);
  const drawW = width - 2 * PAGE_GUTTER;
  const battles = person ? [...new Map(person.battles.map(b => [b.slug, b])).values()] : [];

  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 12 }}>
        <PageHead art="ties" title="العلاقات" palette={palette} />
        {picked.length > 0 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: CHIP_ROW_GAP }}>
          {picked.map(s => <Chip key={s} label={name(s)} on palette={palette} onClear={() => pick(picked.filter(p => p !== s))} />)}
        </View>}
        <View style={{ flexDirection: 'row', gap: ACTIONS_GAP }}>
          <View><Button variant="outline" iconFirst Icon={Plus} label="أضف" onPress={() => setAdding(true)} /><GuideDot step="between" at="under" bubble /></View>
          {picked.length > QUICK_TO_CLEAR && <Button variant="outline" iconFirst Icon={Trash2} label="امسح الكل" onPress={() => pick([])} />}
        </View>
        {picked.length === 0 && !guided && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>اختر شخصًا لترى صلاته، أو أكثر لترى أقرب الصلات بينهم.</Text>}
        {picked.length > 1 && <TiesBetween picked={picked} />}
        {person && trail.length > 1 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4 }}>
            {trail.map((s, i) => (i < trail.length - 1
              ? <Button key={`${s}${i}`} variant="plain" label={`${personName(findPerson(s)!)} ←`} onPress={() => walk(trail.slice(0, i + 1))} />
              : <Text key={`${s}${i}`} style={{ color: palette.ink, fontSize: 15 }}>{personName(findPerson(s)!)}</Text>))}
          </View>
        )}
        {person && <CardWithRow uncapped="home" palette={palette} gap={12} bleed row={<>
          <IconButton name={person.sex === 'FEMALE' ? 'ترجمتها' : 'ترجمته'} Icon={Milestone} label={person.sex === 'FEMALE' ? 'ترجمتها' : 'ترجمته'} onPress={() => openPerson(person.slug)} />
          <IconButton name="النسب" Icon={Network} label="النسب" onPress={() => goTo({ pathname: '/nasab', params: { slug: person.slug } })} />
          <SaveButton saves={{ kind: 'ties', item: person.slug, text: `${person.sex === 'FEMALE' ? 'صلاتها' : 'صلاته'}: ${sentenceName(person)}` }} />
          <CardShare label={`شارك صلات ${ofName(person)}`} head={<ShareHead title={sentenceName(person)} sub="العلاقات" palette={palette} />} palette={palette}>
            {inner => <TiesRing slug={person.slug} width={inner} palette={palette} />}
          </CardShare>
        </>}>
        <TiesRing slug={person.slug} width={drawW} palette={palette} onPick={go} onShow={setShown} />
        {battles.length > 0 && <>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{person.sex === 'FEMALE' ? 'شهدت' : 'شهد'}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {battles.map(b => (
              <Chip key={b.slug} label={unvowelled(b.name).replace(/^(?:غزوة|معركة|وقعة)\s+/u, '')} on={false} palette={palette}
                onPress={battleOf(b.slug) ? () => openBattle(b.slug) : undefined} />
            ))}
          </View>
        </>}
        {person.titles.length > 0 && <>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{person.sex === 'FEMALE' ? 'ألقابها وأوصافها' : 'ألقابه وأوصافه'}</Text>
          <NameChips person={person} linked titlesOnly palette={palette} />
        </>}
        {groups.length === 0 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>لا صلات مذكورة في الترجمة.</Text>}
        <Credit facts={groups.flatMap(g => g.ties.map(tie => tie.link))} palette={palette} />
        </CardWithRow>}
      </ScrollView>
      <TieSheet tie={shown} onClose={() => setShown(undefined)} palette={palette} />
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={s => pick([...picked, s])} palette={palette} />
    </PicturePage>
  );
}
