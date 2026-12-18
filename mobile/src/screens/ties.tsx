import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { usePageWidth } from '@/ui/column';
import { router, useLocalSearchParams } from 'expo-router';
import type { Tie } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useShrinkOnScroll } from '@/lib/chrome';
import PageTitle from '@/ui/PageTitle';
import Chip from '@/ui/Chip';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import { CardWithRow } from '@/ui/Card';
import CardShare, { ShareHead } from '@/ui/CardShare';
import SaveButton from '@/ui/SaveButton';
import { Milestone, Network, Plus } from 'lucide-react-native';
import { PAGE_GUTTER, usePalette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openPerson, openBattle } from '@/lib/ways';
import { battleOf } from '@/lib/battles';
import { findPerson, GRAPH, ofName, personName, sentenceName, titleLabel, unvowelled } from '@/lib/tarajim';
import TiesRing, { TieSheet, tiesOf } from '@/components/TiesRing';
import { Credit } from '@/components/Credit';
import PersonPickerSheet from '@/components/PersonPickerSheet';
import { TiesBetween, openingPeople } from '@/components/TiesBetween';

export default function TiesScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const onScroll = useShrinkOnScroll();
  const width = usePageWidth();
  const { slug = '', slugs } = useLocalSearchParams<{ slug?: string; slugs?: string }>();
  const [picked, setPicked] = useState<string[]>(() => (findPerson(slug) ? [slug] : openingPeople(slugs ?? '')));
  const [trail, setTrail] = useState<string[]>(() => (picked.length === 1 ? picked : []));
  const [adding, setAdding] = useState(false);
  const [shown, setShown] = useState<Tie | undefined>();
  const at = picked.length === 1 ? picked[0] : undefined;
  const person = at ? findPerson(at) : undefined;
  const groups = useMemo(() => (at ? tiesOf(at) : []), [at]);
  const walk = (next: string[]) => { setTrail(next); setPicked(next.slice(-1)); };
  const pick = (next: string[]) => { setPicked(next); setTrail(next.length === 1 ? next : []); };
  const back = () => (at && trail.length > 1 ? walk(trail.slice(0, -1)) : router.canGoBack() ? router.back() : goTo('/tarajim'));
  const go = (to: string) => walk([...trail, to]);
  const name = (s: string) => personName(GRAPH.nodes.get(s)!);
  const drawW = Math.min(width - 2 * PAGE_GUTTER, 480);
  const battles = person ? [...new Map(person.battles.map(b => [b.slug, b])).values()] : [];

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 12 }}>
        <PageTitle text="الصلات" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {picked.map(s => <Chip key={s} label={name(s)} on palette={palette} onClear={picked.length > 1 ? () => pick(picked.filter(p => p !== s)) : undefined} />)}
          <Chip Icon={Plus} label="أضف" on={false} small palette={palette} onPress={() => setAdding(true)} />
        </View>
        {picked.length === 0 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>اختر شخصًا لترى صلاته، أو أكثر لترى أقرب الصلات بينهم.</Text>}
        {picked.length > 1 && <TiesBetween picked={picked} />}
        {person && trail.length > 1 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4 }}>
            {trail.map((s, i) => (i < trail.length - 1
              ? <Button key={`${s}${i}`} variant="plain" label={`${personName(findPerson(s)!)} ←`} onPress={() => walk(trail.slice(0, i + 1))} />
              : <Text key={`${s}${i}`} style={{ color: palette.ink, fontSize: 15 }}>{personName(findPerson(s)!)}</Text>))}
          </View>
        )}
        {person && <CardWithRow palette={palette} gap={12} bleed row={<>
          <IconButton name={person.sex === 'FEMALE' ? 'ترجمتها' : 'ترجمته'} Icon={Milestone} label={person.sex === 'FEMALE' ? 'ترجمتها' : 'ترجمته'} onPress={() => openPerson(person.slug)} />
          <IconButton name="النسب" Icon={Network} label="النسب" onPress={() => goTo({ pathname: '/nasab', params: { slug: person.slug } })} />
          <SaveButton saves={{ kind: 'ties', item: person.slug, text: `${person.sex === 'FEMALE' ? 'صلاتها' : 'صلاته'}: ${sentenceName(person)}` }} />
          <CardShare label={`شارك صلات ${ofName(person)}`} head={<ShareHead title={sentenceName(person)} sub="الصلات" palette={palette} />} palette={palette}>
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
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {person.titles.map(title => (
              <Chip key={title.title} label={titleLabel(title)} on={false} palette={palette}
                onPress={title.shared ? () => goTo({ pathname: '/people', params: { title: title.title, at: String(Date.now()) } }) : undefined} />
            ))}
          </View>
        </>}
        {groups.length === 0 && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>لا صلات مذكورة في الترجمة.</Text>}
        <Credit facts={groups.flatMap(g => g.ties.map(tie => tie.link))} palette={palette} />
        </CardWithRow>}
      </ScrollView>
      <TieSheet tie={shown} onClose={() => setShown(undefined)} palette={palette} />
      <PersonPickerSheet open={adding} onClose={() => setAdding(false)} picked={picked} onPick={s => pick([...picked, s])} palette={palette} />
    </View>
  );
}
