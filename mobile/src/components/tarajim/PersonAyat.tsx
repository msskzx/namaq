import { useRef } from 'react';
import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { ayahGroups, factSources, namePieces, type AppPerson, type AyahGroup } from '@shared/tarajim';
import { surahName } from '@shared/quran/surahNames';
import { num } from '@shared/quran/arabicNumber';
import { citeSource, type QuizSource } from '@shared/quiz/sources';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import TapRow from '@/ui/TapRow';
import QuoteBar from '@/ui/QuoteBar';
import { SharedCard } from '@/ui/CardShare';
import { sourcesOf } from '@/ui/SourceLine';
import SahihSaying from '@/components/SahihSaying';
import LitAyat from '@/components/quran/text/LitAyat';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import { StoryLinkRow } from '@/components/stories/StoryParts';
import { ayahMushafTokens, ayahMushafWords, HIZB_MARK } from '@/lib/mushaf';
import { storyAyatOf } from '@/lib/links';
import { openAyahPage } from '@/lib/ways';
import { personName } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';

type Told = ReturnType<typeof storyAyatOf>[number];
export type PersonAyahItem = AyahGroup & { told?: Told };

const PLACE_WIDTH = 72;

const ayahOrder = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

export function personAyat(person: AppPerson) {
  const ayat = person.ayat.filter(fact => typeof fact.value === 'string');
  const told = storyAyatOf(person.slug, ayat.map(fact => fact.value as string));
  const items: PersonAyahItem[] = [...ayahGroups(ayat), ...told.map(each => ({ keys: each.keys, quotes: [], told: each }))]
    .sort((a, b) => ayahOrder(a.keys[0]) - ayahOrder(b.keys[0]));
  const allRevealed = ayat.every(fact => fact.kind === 'REVEALED_ABOUT');
  const f = person.sex === 'FEMALE';
  const title = allRevealed ? (f ? 'آيات نزلت فيها' : 'آيات نزلت فيه') : (f ? 'آيات فيها' : 'آيات فيه');
  const revealedMark = (item: PersonAyahItem) => (!allRevealed && item.quotes.some(quote => quote.facts.some(fact => fact.kind === 'REVEALED_ABOUT')) ? (f ? 'نزلت فيها' : 'نزلت فيه') : undefined);
  return { ayat, items, title, revealedMark };
}

export const itemSources = (item: PersonAyahItem): QuizSource[] =>
  [...item.quotes.flatMap(quote => factSources(quote.facts, true)), ...(item.told?.ayat.refs.map(citeSource) ?? [])];

type Run = [number, number, number];

function runsOf(keys: string[]): Run[] {
  const runs: Run[] = [];
  for (const [surah, ayah] of keys.map(key => key.split(':').map(Number))) {
    const last = runs[runs.length - 1];
    if (last && last[0] === surah && last[2] === ayah - 1) last[2] = ayah;
    else runs.push([surah, ayah, ayah]);
  }
  return runs;
}

const span = ([, first, last]: Run) => `${num(first)}${last > first ? `–${num(last)}` : ''}`;

const runsName = (runs: Run[]) => runs.map((run, i) => `${i && runs[i - 1][0] === run[0] ? '' : `${surahName(run[0])} `}${span(run)}`).join('، ');

export const ayatName = (keys: string[]) => runsName(runsOf(keys));

const itemLine = (item: PersonAyahItem, mark?: string) => [ayatName(item.keys), item.told?.story.name, mark].filter(Boolean).join(' · ');

export function AyatIndex({ items, palette, revealedMark, onOpen }: { items: PersonAyahItem[]; palette: Palette;
  revealedMark: (item: PersonAyahItem) => string | undefined; onOpen?: (key: string) => void }) {
  return <>{items.map((item, i) => {
    const key = item.keys[0];
    const id = [item.told?.story.slug, ...item.keys].join(' ');
    const tokens = ayahMushafTokens(key);
    const [first, ...rest] = runsOf(item.keys);
    const tag = [rest.length ? `و${runsName(rest)}` : '', item.told?.story.name, revealedMark(item)].filter(Boolean).join(' · ');
    const cells = <>
      <View style={{ width: PLACE_WIDTH, alignItems: 'center', justifyContent: 'center', borderEndWidth: 1, borderColor: palette.rule, paddingEnd: 10 }}>
        <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center' }}>{surahName(first[0])}</Text>
        <Text numberOfLines={1} style={{ color: palette.ink, fontSize: first[2] > first[1] ? 17 : 22, textAlign: 'center' }}>{span(first)}</Text>
      </View>
      <View style={{ flex: 1, gap: 2, justifyContent: 'center' }}>
        <AyahFlow color={palette.ink} menu={key} lines={2} fade>
          {tokens.map((token, at) => <AyahWords key={at} place={token === HIZB_MARK ? undefined : { key, word: at - tokens.slice(0, at).filter(each => each === HIZB_MARK).length }}>{`${at ? ' ' : ''}${token}`}</AyahWords>)}
        </AyahFlow>
        {tag ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{tag}</Text> : null}
      </View>
    </>;
    const style = { alignItems: 'stretch' as const, gap: 12, paddingVertical: 12, ...(i ? { borderTopWidth: 1, borderColor: palette.rule } : {}) };
    const label = itemLine(item, revealedMark(item));
    return onOpen
      ? <TapRow key={id} role="link" label={label} onPress={() => onOpen(key)} style={style}>{cells}</TapRow>
      : <View key={id} style={[style, { flexDirection: 'row' }]}>{cells}</View>;
  })}</>;
}

export function AyahCard({ item, names, palette, linked, mark }: { item: PersonAyahItem; names: string[]; palette: Palette; linked: boolean; mark?: string }) {
  const place = [ayatName(item.keys), mark].filter(Boolean).join(' · ');
  return (
    <SharedCard palette={palette} gap={12} source={sourcesOf(itemSources(item))} shareLabel={`شارك ${place}`}>
      <LitAyat ayat={item.keys.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={item.keys} palette={palette} />
      {linked
        ? <Button variant="plain" label={place} Icon={ChevronLeft} onPress={() => openAyahPage(item.keys[0])} />
        : <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{place}</Text>}
      <View accessibilityElementsHidden importantForAccessibility="no" style={{ height: 1, backgroundColor: palette.rule, marginVertical: 2 }} />
      {item.told && <StoryLinkRow story={item.told.story} palette={palette} first />}
      {item.quotes.flatMap(quote => quote.facts).map(fact => (fact.sahih
        ? <SahihSaying key={fact.text} fact={fact} names={names} palette={palette} />
        : <QuoteBar key={fact.text} pieces={namePieces(fact.text, names)} palette={palette} size={17} />))}
    </SharedCard>
  );
}

export function useJumpTo(at: string | undefined, scrollTo: (y: number) => void) {
  const left = useRef(false);
  const placed = (key: string) => (y: number) => { if (!left.current && key === at) scrollTo(y); };
  return { placed, leave: () => { left.current = true; } };
}

export const personNames = (person: AppPerson) => [personName(person), ...person.kunya.map(fact => fact.text), ...person.laqab.map(fact => fact.text)];
