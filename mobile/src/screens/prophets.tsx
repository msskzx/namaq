import { useDeferredValue, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { findProphet, PROPHETS, prophetName } from '@shared/quran/prophets';
import { STORY_EVENTS } from '@shared/quran/prophets/stories';
import { holdsTerms } from '@shared/quran/searchAll';
import ProphetStory from '@/components/ProphetStory';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import StripTabs from '@/ui/StripTabs';
import TapRow from '@/ui/TapRow';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import UnderBar, { useUnderBarSpace } from '@/ui/UnderBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { isString, readJson, writeJson } from '@/lib/storage';
import { usePalette, type Palette } from '@/lib/theme';

const PICKED = 'prophets-picked';
const SEARCH = 'ابحث في قصص الأنبياء';

function Found({ query, onOpen, palette }: { query: string; onOpen: (slug: string, event: number) => void; palette: Palette }) {
  const found = STORY_EVENTS.filter(item => holdsTerms(`${item.prophet} ${item.title}`, query));
  if (!found.length) return <Empty text="لا حدث في القصص فيه هذه الكلمات" palette={palette} />;
  return (
    <Card palette={palette} pad={[4, 14]} gap={0}>
      {found.map((item, i) => (
        <TapRow key={`${item.slug}:${item.event}`} onPress={() => onOpen(item.slug, item.event)} role="link" label={`${item.title}، ${item.prophet}`}
          style={{ alignItems: 'center', gap: 6, borderTopWidth: i ? 1 : 0, borderColor: `${palette.rule}70`, paddingVertical: 6 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{item.title}</Text>
            <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{item.prophet}</Text>
          </View>
          <ChevronLeft size={18} color={palette.muted} />
        </TapRow>
      ))}
    </Card>
  );
}

export default function ProphetsTab() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const barSpace = useTopBarSpace();
  const [topSpace, setUnder] = useUnderBarSpace();
  const [slug, setSlug] = useState(() => findProphet(readJson(PICKED, isString) ?? '')?.slug ?? 'musa');
  const [start, setStart] = useState<number>();
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const at = Math.max(0, PROPHETS.findIndex(p => p.slug === slug));
  const pick = (next: string, event?: number) => {
    setSlug(next);
    setStart(event);
    writeJson(PICKED, next);
  };
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <ProphetStory key={`${slug}:${start ?? ''}`} slug={slug} inTab startEvent={start} top={topSpace} header={help => <>
        <TopBar hub help={help} search={{ value: query, onChangeText: setQuery, placeholder: SEARCH, label: SEARCH }} />
        {typed ? (
          <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" style={[StyleSheet.absoluteFill, { zIndex: 1, backgroundColor: palette.paper }]}
            contentContainerStyle={{ padding: 16, paddingTop: barSpace + 16, paddingBottom: bottom, gap: 10 }}>
            <Found query={typed} palette={palette} onOpen={(next, event) => { setQuery(''); pick(next, event); }} />
          </ScrollView>
        ) : (
          <UnderBar onHeight={setUnder}>
            <StripTabs labels={PROPHETS.map(p => p.name)} names={PROPHETS.map(prophetName)} at={at} onPick={i => pick(PROPHETS[i].slug)} palette={palette} />
          </UnderBar>
        )}
      </>} />
    </View>
  );
}
