import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { router, useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import Card from '@/ui/Card';
import Button, { Row } from '@/ui/Button';
import { Text } from '@/ui/Text';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { allPeople, findPerson, tiesGraph, PROPHET } from '@/lib/tarajim';
import { NasabTree } from '@/components/NasabTree';
import PersonPickerSheet from '@/components/PersonPickerSheet';
import NasabSuggestions from '@/components/NasabSuggestions';
import TieLine from '@/components/TieLine';
import { GuideDot } from '@/components/HubGuide';
import { useGuidePress } from '@/lib/hooks/useGuidePress';
import { finishStep, useGuiding } from '@/lib/guides';
import { meetTies, stepSources } from '@shared/peopleCards';
import { lineOf, meetingOf } from '@shared/tarajimLine';
import { SECTION_LINE } from '@/lib/sectionLines';

const FIRST_SHOWN = [PROPHET, 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab'];
const lineage = (slug: string) => lineOf(findPerson(slug)!, allPeople());

export default function NasabScreen() {
  const { palette, onScroll, atHead } = usePicturePage('nasab');
  const bottom = useTabBarSpace();
  const { slug = '', pick } = useLocalSearchParams<{ slug?: string; pick?: string }>();
  const guided = useGuiding('nasab');
  const [picked, setPicked] = useState(() => {
    const given = slug.split(',').filter(s => findPerson(s));
    return given.length ? given : guided ? [PROPHET, 'ali-ibn-abi-talib'] : FIRST_SHOWN;
  });
  const [removed, setRemoved] = useState(false);
  useGuidePress('nasab', removed ? 1 : 0);
  const [adding, setAdding] = useState(!!pick);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const pair = picked.length === 2;
  const ties = pair ? meetTies(tiesGraph(), picked[0], picked[1]) : [];
  const draw = (slugs: string[]) => {
    setPicked(slugs);
    if (slugs.length !== 2) { if (slugs.length > 2) finishStep('nasab', 'وصلت. هذا نسبهم معًا'); return; }
    scroll.current?.scrollTo({ y: 0, animated: true });
    finishStep('nasab', meetingOf(lineage(slugs[0]), lineage(slugs[1])) ? undefined : 'وصلت. لم نجد أين يلتقي نسبهما');
  };
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 16 }}>
        <PageHead art="nasab" title="النسب" line={SECTION_LINE.nasab} palette={palette} />
        <TieLine headline ties={ties} palette={palette} />
        <NasabTree lit slugs={picked} palette={palette} credit={stepSources(ties)} onAdd={() => setAdding(true)}
          onRemove={slug => { setRemoved(true); setPicked(picked.filter(each => each !== slug)); }} point={guided && !removed ? picked.at(-1) : undefined} />
        {picked.length === 0 && (
          <Card palette={palette} gap={10}>
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>أضف علمًا لترى نسبه.</Text>
            <Row><View><Button pill iconFirst label="أضف" Icon={Plus} onPress={() => setAdding(true)} /><GuideDot step="nasab" at="under" bubble /></View></Row>
          </Card>
        )}
        <NasabSuggestions drawn={picked} palette={palette} onPick={draw} />
      </ScrollView>
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={slug => draw([...picked, slug])} palette={palette} />
    </PicturePage>
  );
}
