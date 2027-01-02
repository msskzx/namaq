import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { lifeSources, type LifeItem } from '@shared/events/lifeTimeline';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openPerson } from '@/lib/ways';
import { findPerson, ofName, PROPHET } from '@/lib/tarajim';
import { lifePartner, personLife, wholeLife } from '@/lib/life';
import { LifeSheet } from '@/components/LifeTimeline';
import LivesTogether, { LifePeople } from '@/components/LivesTogether';
import PersonPickerSheet from '@/components/PersonPickerSheet';
import { hasBattleLines, PersonBattles } from '@/components/PersonView';
import { useGuidePress } from '@/lib/hooks/useGuidePress';
import { personLine, SECTION_LINE } from '@/lib/sectionLines';

const prophetFirst = (slugs: string[]) => [...slugs].sort((a, b) => Number(b === PROPHET) - Number(a === PROPHET));

const OPENING = [PROPHET, 'abu-bakr-as-siddiq'];
function openingPeople(slugs: string) {
  const given = slugs.split(',').filter(s => findPerson(s));
  if (given.length === 0) return OPENING;
  const partner = given.length === 1 ? lifePartner(given[0]) : undefined;
  return partner && findPerson(partner) ? [...given, partner] : given;
}

export default function LifeScreen() {
  const { palette, onScroll, atHead } = usePicturePage('life');
  const bottom = useTabBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { slugs = '' } = useLocalSearchParams<{ slugs?: string }>();
  const [picked, setPicked] = useState(() => prophetFirst(openingPeople(slugs)));
  const [removed, setRemoved] = useState(false);
  const press = !removed ? 0 : picked.length < 2 ? 1 : 2;
  useGuidePress('life', press);
  const [adding, setAdding] = useState(false);
  const [shown, setShown] = useState<LifeItem | undefined>();
  const people = picked.map(slug => findPerson(slug)!);
  const alone = people.length === 1 ? people[0] : undefined;
  const lives = alone ? wholeLife : personLife;
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 12 }}>
        <PageHead art="life" title={!alone ? 'حياتهم معًا' : alone.sex === 'FEMALE' ? 'حياتها' : 'حياته'} line={alone ? personLine('life', alone) : SECTION_LINE.life} palette={palette} />
        <LifePeople slugs={picked} onAdd={() => setAdding(true)} onRemove={slug => { setRemoved(true); setPicked(picked.filter(p => p !== slug)); }} point={press === 0 ? picked.at(-1) : press === 1 ? 'add' : undefined} palette={palette} />
        {people.length > 0 && <LivesTogether slugs={picked} point={press === 2} show={setShown} palette={palette} />}
        {people.filter(person => lives(person).length === 0).map(person => (
          <Text key={person.slug} style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>لا أحداث مؤرخة بعد لـ{ofName(person)} في التراجم المضافة.</Text>
        ))}
        {alone && hasBattleLines(alone) && <Card palette={palette} gap={10}><PersonBattles person={alone} palette={palette} linked onPerson={openPerson} /></Card>}
        {people.length > 0 && <SourceLine sources={sourcesOf(lifeSources(people.flatMap(lives)))} palette={palette} />}
        {people.length < 2 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{alone ? 'أضف علمًا آخر لتضع حياتيهما جنبًا إلى جنب.' : 'أضف علمًا لترى حياته.'}</Text>}
      </ScrollView>
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={slug => setPicked(prophetFirst([...picked, slug]))} palette={palette} />
      <LifeSheet item={shown} onClose={() => setShown(undefined)} palette={palette} />
    </PicturePage>
  );
}
