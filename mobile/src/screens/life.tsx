import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { lifeSources, type LifeItem } from '@shared/events/lifeTimeline';
import { Text } from '@/ui/Text';
import { CardWithRow } from '@/ui/Card';
import { sourcesOf } from '@/ui/SourceLine';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import { usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openPerson } from '@/lib/ways';
import { findPerson, ofName, personName, PROPHET } from '@/lib/tarajim';
import { lifeOf, lifePartner, personLife, personLifeAndStories } from '@/lib/life';
import { LifeSheet } from '@/components/LifeTimeline';
import LifeColumns from '@/components/LifeColumns';
import PersonPickerSheet from '@/components/PersonPickerSheet';
import { PersonLife } from '@/components/PersonView';

const OPENING = [PROPHET, 'abu-bakr-as-siddiq'];
function openingPeople(slugs: string) {
  const given = slugs.split(',').filter(s => findPerson(s));
  if (given.length === 0) return OPENING;
  const partner = given.length === 1 ? lifePartner(given[0]) : undefined;
  return partner && findPerson(partner) ? [...given, partner] : given;
}

export default function LifeScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { slugs = '' } = useLocalSearchParams<{ slugs?: string }>();
  const [picked, setPicked] = useState(() => openingPeople(slugs));
  const [adding, setAdding] = useState(false);
  const [shown, setShown] = useState<LifeItem | undefined>();
  const back = () => (router.canGoBack() ? router.back() : goTo('/tarajim'));
  const name = (slug: string) => personName(findPerson(slug)!);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 12 }}>
        <PageTitle text={picked.length > 1 ? 'حياتهم جنبًا إلى جنب' : findPerson(picked[0] ?? '')?.sex === 'FEMALE' ? 'حياتها' : 'حياته'} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: CHIP_ROW_GAP }}>
          {picked.map(s => <Chip key={s} label={name(s)} on palette={palette} onClear={picked.length > 1 ? () => setPicked(picked.filter(p => p !== s)) : undefined} />)}
          <Chip Icon={Plus} label="أضف" on={false} small palette={palette} onPress={() => setAdding(true)} />
        </View>
        {picked.length > 1 && (
          <CardWithRow uncapped="home" palette={palette} pad={[14, 8]} gap={6} source={sourcesOf(lifeSources(picked.flatMap(s => personLife(findPerson(s)!))))}>
            <LifeColumns slugs={picked} palette={palette} show={setShown} />
            {picked.filter(s => lifeOf(s).length === 0).map(s => (
              <Text key={s} style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>لا أحداث مؤرخة بعد لـ{ofName(findPerson(s)!)} في التراجم المضافة.</Text>
            ))}
          </CardWithRow>
        )}
        {picked.length === 1 && (
          <CardWithRow uncapped="home" palette={palette} gap={10} source={sourcesOf(lifeSources(personLifeAndStories(findPerson(picked[0])!).items))}>
            <PersonLife person={findPerson(picked[0])!} palette={palette} linked onPerson={openPerson} />
          </CardWithRow>
        )}
        {picked.length === 1 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>أضف علمًا آخر لتضع حياتيهما جنبًا إلى جنب.</Text>}
      </ScrollView>
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={slug => setPicked([...picked, slug])} palette={palette} />
      <LifeSheet item={shown} onClose={() => setShown(undefined)} palette={palette} />
    </View>
  );
}
