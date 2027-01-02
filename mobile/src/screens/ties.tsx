import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useDrawingWidth } from '@/ui/column';
import { router, useLocalSearchParams } from 'expo-router';
import type { Tie } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Chip from '@/ui/Chip';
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
import { findPerson, ofName, sentenceName, unvowelled } from '@/lib/tarajim';
import TiesRing, { TieSheet, tiesOf } from '@/components/TiesRing';
import { Credit } from '@/components/Credit';
import NameChips from '@/components/tarajim/NameChips';
import PersonPickerSheet from '@/components/PersonPickerSheet';
import { TiesBetween, openingPeople } from '@/components/TiesBetween';
import { GuideDot } from '@/components/HubGuide';
import { finishStep, useGuiding } from '@/lib/guides';
import { useGuidePress } from '@/lib/hooks/useGuidePress';
import { SECTION_LINE } from '@/lib/sectionLines';

const ACTIONS_GAP = 16;
const GUIDED = ['abu-bakr-as-siddiq', 'aisha-bint-abi-bakr'];

export default function TiesScreen() {
  const { palette, onScroll, atHead } = usePicturePage('ties');
  const bottom = useTabBarSpace();
  const width = useDrawingWidth();
  const { slug = '', slugs } = useLocalSearchParams<{ slug?: string; slugs?: string }>();
  const guided = useGuiding('between');
  const [picked, setPicked] = useState<string[]>(() => (findPerson(slug) ? [slug] : guided ? GUIDED : openingPeople(slugs ?? '')));
  const [added, setAdded] = useState<string | undefined>();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [adding, setAdding] = useState(false);
  const [shown, setShown] = useState<Tie | undefined>();
  const [removed, setRemoved] = useState(false);
  useGuidePress('between', removed ? 1 : 0);
  const at = picked.length === 1 ? picked[0] : undefined;
  const person = at ? findPerson(at) : undefined;
  const groups = useMemo(() => (at ? tiesOf(at) : []), [at]);
  const pick = (next: string[]) => { if (next.length > picked.length && next.length > 1) finishStep('between'); setPicked(next); };
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  const remove = (slug: string) => { setAdded(undefined); setRemoved(true); pick(picked.filter(each => each !== slug)); };
  const drawW = width - 2 * PAGE_GUTTER;
  const battles = person ? [...new Map(person.battles.map(b => [b.slug, b])).values()] : [];

  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 12 }}>
        <PageHead art="ties" title="العلاقات" line={SECTION_LINE.ties} palette={palette} />
        <View style={{ flexDirection: 'row', gap: ACTIONS_GAP }}>
          <View><Button pill iconFirst Icon={Plus} label="أضف" onPress={() => setAdding(true)} />{removed && <GuideDot step="between" at="under" bubble />}</View>
          {picked.length > 1 && <Button pill iconFirst Icon={Trash2} label="امسح الكل" onPress={() => { setRemoved(true); pick([]); }} />}
        </View>
        {picked.length === 0 && !guided && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>اختر شخصًا لترى صلاته، أو أكثر لترى أقرب الصلات بينهم.</Text>}
        {picked.length > 1 && <TiesBetween picked={picked} point={guided && !removed ? picked.at(-1) : undefined} added={added} onFilter={() => setAdded(undefined)} onApart={() => scroll.current?.scrollToEnd({ animated: true })} onRemove={remove} />}
        {person && <CardWithRow uncapped="home" palette={palette} gap={12} bleed row={<>
          <IconButton name={person.sex === 'FEMALE' ? 'ترجمتها' : 'ترجمته'} Icon={Milestone} label={person.sex === 'FEMALE' ? 'ترجمتها' : 'ترجمته'} onPress={() => openPerson(person.slug)} />
          <IconButton name="النسب" Icon={Network} label="النسب" onPress={() => goTo({ pathname: '/nasab', params: { slug: person.slug } })} />
          <SaveButton saves={{ kind: 'ties', item: person.slug, text: `${person.sex === 'FEMALE' ? 'صلاتها' : 'صلاته'}: ${sentenceName(person)}` }} />
          <CardShare label={`شارك صلات ${ofName(person)}`} head={<ShareHead title={sentenceName(person)} sub="العلاقات" palette={palette} />} palette={palette}>
            {inner => <TiesRing slug={person.slug} width={inner} palette={palette} />}
          </CardShare>
        </>}>
        <TiesRing slug={person.slug} width={drawW} palette={palette} onPick={openPerson} onShow={setShown} onRemove={remove} />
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
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={s => { setAdded(s); pick([...picked, s]); }} palette={palette} />
    </PicturePage>
  );
}
