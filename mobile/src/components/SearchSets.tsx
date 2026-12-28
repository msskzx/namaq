import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { mukhtarHead } from '@shared/lexicon/mukhtar';
import { num, timesCount } from '@shared/quran/arabicNumber';
import { FEATURE_ICON } from '@/components/featureIcons';
import ChapterCard from '@/components/stories/ChapterCard';
import PersonCards from '@/components/tarajim/PersonCards';
import type { AppHit as SearchHit, AppKind as SearchKind } from '@/lib/searchAll';
import { chaptersFound } from '@/lib/stories';
import { findPerson } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { battleWay, goTo, openMushaf, openStory } from '@/lib/ways';
import Card from '@/ui/Card';
import Chip from '@/ui/Chip';
import Preserved from '@/ui/Preserved';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import ZoomOpen from '@/ui/ZoomOpen';
import { MIN_TAP } from '@/ui/tapSize';

type Of<Kind extends SearchKind> = Extract<SearchHit, { kind: Kind }>;
type Found = { hits: SearchHit[]; onPick?: () => void; palette: Palette };

const only = <Kind extends SearchKind>(kind: Kind, hits: SearchHit[]) => hits.filter((hit): hit is Of<Kind> => hit.kind === kind);

const PAIR = { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 } as const;
const HALF = '48.5%';

function Chips({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 4 }}>{children}</View>;
}

function Surahs({ hits, onPick, palette }: Found) {
  return (
    <Chips>
      {only('surah', hits).map(hit => <Chip key={hit.number} role="link" label={`${num(hit.number)} ${hit.name}`} on={false} onPress={() => { onPick?.(); openMushaf(`${hit.number}:1`); }} palette={palette} />)}
    </Chips>
  );
}

function Words({ hits, onPick, palette }: Found) {
  return (
    <Chips>
      {only('word', hits).map(hit => <Chip key={hit.id} role="link" quran label={hit.name} count={hit.count} accessibilityLabel={`${hit.name}، ${timesCount(hit.count)}`} on={false}
        onPress={() => { onPick?.(); goTo({ pathname: '/word', params: { ids: String(hit.id) } }); }} palette={palette} />)}
    </Chips>
  );
}

function Roots({ hits, onPick, palette }: Found) {
  return (
    <Chips>
      {only('lexicon', hits).map(hit => (
        <Card key={hit.at} palette={palette} pad={[4, 14]} accessibilityRole="link" onPress={() => { onPick?.(); goTo({ pathname: '/lexicon-entry', params: { at: String(hit.at) } }); }}
          style={{ minHeight: MIN_TAP, justifyContent: 'center' }}>
          <Preserved passage={mukhtarHead(hit.at)} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right', writingDirection: 'rtl' }} />
        </Card>
      ))}
    </Chips>
  );
}

function Battles({ hits, onPick, palette }: Found) {
  return (
    <View style={PAIR}>
      {only('battle', hits).map(hit => (
        <View key={hit.slug} style={{ width: HALF }}>
          <ZoomOpen way={battleWay(hit.slug)} fill>{open => (
            <Card palette={palette} pad={[8, 10]} accessibilityRole="link" onPress={() => { onPick?.(); open(); }} style={{ flexGrow: 1, minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <FEATURE_ICON.battles size={24} color={palette.ink} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{hit.name}</Text>
                {hit.line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{hit.line}</Text> : null}
              </View>
            </Card>
          )}</ZoomOpen>
        </View>
      ))}
    </View>
  );
}

function Stories({ hits, onPick, palette }: Found) {
  const chapters = chaptersFound(only('sira', hits));
  return (
    <View style={{ ...PAIR, alignItems: 'flex-start' }}>
      {chapters.map(({ chapter, stories }) => (
        <ChapterCard key={chapter.name} chapter={chapter} onPick={onPick} palette={palette} width={chapters.length > 1 ? HALF : '100%'} fill={false}>
          {stories.length > 0 && stories.map(story => (
            <TapRow key={story.slug} role="link" onPress={() => { onPick?.(); openStory(story.slug); }} style={{ alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 1, borderColor: `${palette.rule}60` }}>
              <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{story.name}</Text>
              <ChevronLeft size={18} color={palette.muted} />
            </TapRow>
          ))}
        </ChapterCard>
      ))}
    </View>
  );
}

function People({ hits, onPick, palette }: Found) {
  return <PersonCards people={only('person', hits).flatMap(hit => findPerson(hit.slug) ?? [])} onPick={onPick} palette={palette} />;
}

const SETS = ['surah', 'word', 'lexicon', 'battle', 'sira', 'person'] as const;
type SetKind = typeof SETS[number];

export const isSet = (kind: SearchKind): kind is SetKind => SETS.some(each => each === kind);

export function HitSet({ kind, ...found }: Found & { kind: SetKind }) {
  switch (kind) {
    case 'surah': return <Surahs {...found} />;
    case 'word': return <Words {...found} />;
    case 'lexicon': return <Roots {...found} />;
    case 'battle': return <Battles {...found} />;
    case 'sira': return <Stories {...found} />;
    case 'person': return <People {...found} />;
  }
}
