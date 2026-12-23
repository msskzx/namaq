import { useCallback, useDeferredValue, useRef, useState, type ComponentRef } from 'react';
import { FlatList, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSharedValue } from 'react-native-reanimated';
import { ChevronDown, ChevronLeft, ChevronUp, List } from 'lucide-react-native';
import type { PageKey, StoriesPage, StoryChapter } from '@shared/stories/pages';
import { CHAPTER_BATTLE } from '@shared/stories/chapterBattles';
import { storySearchText, type AppStory } from '@shared/stories/story';
import { storyMatch } from '@shared/stories/storyMatch';
import { holdsTerms } from '@shared/quran/searchAll';
import Empty from '@/ui/Empty';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import StripTabs from '@/ui/StripTabs';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import UnderBar, { useUnderBarSpace } from '@/ui/UnderBar';
import Card from '@/ui/Card';
import Sheet from '@/ui/Sheet';
import IconButton from '@/ui/IconButton';
import Reference from '@/ui/Reference';
import { usePalette, type Palette } from '@/lib/theme';
import { setCompact, useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back, openBattle, openStory } from '@/lib/ways';
import { allStories } from '@shared/history';
import { storyChapterList, storyPageList } from '@/lib/stories';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useWebScrollEnd } from '@/lib/hooks/useWebScrollEnd';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';

type Scroller = ComponentRef<typeof ScrollView>;

function StoryRow({ name, slug, palette, onLeave, top = true }: { name: string; slug: string; palette: Palette; onLeave?: () => void; top?: boolean }) {
  return (
    <TapRow onPress={() => { onLeave?.(); openStory(slug); }} role="link" label={name} style={{ alignItems: 'center', gap: 6, borderTopWidth: top ? 1 : 0, borderColor: `${palette.rule}70` }}>
      <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{name}</Text>
      <ChevronLeft size={18} color={palette.muted} />
    </TapRow>
  );
}

function BattleLink({ slug, palette, onLeave, row = false }: { slug: string; palette: Palette; onLeave?: () => void; row?: boolean }) {
  return (
    <TapRow onPress={() => { onLeave?.(); openBattle(slug); }} role="link" label="صفحة الغزوة"
      style={[{ alignItems: 'center', gap: 6 }, row ? { borderTopWidth: 1, borderColor: `${palette.rule}70` } : null]}>
      <FEATURE_ICON.battles size={18} color={palette.ink} />
      <Text style={{ flex: row ? 1 : undefined, color: palette.ink, fontSize: 15, textAlign: 'right' }}>صفحة الغزوة</Text>
      {row ? <ChevronLeft size={16} color={palette.ink} /> : null}
    </TapRow>
  );
}

function ChapterStories({ chapter, palette, onLeave, bare = false }: { chapter: StoryChapter; palette: Palette; onLeave?: () => void; bare?: boolean }) {
  return chapter.stories.map((story, i) => <StoryRow key={story.slug} name={story.name} slug={story.slug} palette={palette} onLeave={onLeave} top={!(bare && i === 0)} />);
}

function ChapterCard({ chapter, palette }: { chapter: StoryChapter; palette: Palette }) {
  const battle = CHAPTER_BATTLE[chapter.name];
  const named = !(chapter.stories.length === 1 && chapter.stories[0].name === chapter.name);
  return (
    <Card palette={palette} pad={[4, 14]} gap={0}>
      {battle ? (
        <TapRow onPress={() => openBattle(battle)} role="link" label={chapter.name} hint="صفحة الغزوة" style={{ alignItems: 'center', gap: 6 }}>
          <FEATURE_ICON.battles size={18} color={palette.ink} />
          <Text accessibilityRole="header" style={{ flex: 1, color: palette.ink, fontSize: 16, textAlign: 'right' }}>{chapter.name}</Text>
          <ChevronLeft size={16} color={palette.ink} />
        </TapRow>
      ) : named ? (
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingTop: 6, paddingBottom: 4 }}>{chapter.name}</Text>
      ) : null}
      <ChapterStories chapter={chapter} palette={palette} bare={!battle && !named} />
    </Card>
  );
}

function FoldedChapterCard({ chapter, palette, startOpen = false, onLeave }: { chapter: StoryChapter; palette: Palette; startOpen?: boolean; onLeave?: () => void }) {
  const [open, setOpen] = useState(startOpen);
  const others = chapter.stories.map(story => story.name).filter(name => name !== chapter.name);
  const battle = CHAPTER_BATTLE[chapter.name];
  return (
    <Card palette={palette} pad={[4, 14]} gap={0}>
      <TapRow onPress={() => setOpen(was => !was)} expanded={open} label={chapter.name} style={{ alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, color: palette.ink, fontSize: 19, textAlign: 'right' }}>{chapter.name}</Text>
        {open ? <ChevronUp size={18} color={palette.muted} /> : <ChevronDown size={18} color={palette.muted} />}
      </TapRow>
      {open ? <>
        <ChapterStories chapter={chapter} palette={palette} onLeave={onLeave} />
        {battle ? <BattleLink slug={battle} palette={palette} onLeave={onLeave} row /> : null}
      </> : others.length ? (
        <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 14, textAlign: 'right', paddingBottom: 8 }}>
          {others.join('، ')}
        </Text>
      ) : null}
    </Card>
  );
}

function YearPage({ page, width, height, top, bottom, palette, scrollers }: { page: StoriesPage; width: number; height: number; top: number; bottom: number; palette: Palette; scrollers: Map<PageKey, Scroller> }) {
  const shrink = useShrinkOnScroll();
  return (
    <ScrollView ref={node => { if (node) scrollers.set(page.key, node); else scrollers.delete(page.key); }} onScroll={shrink} scrollEventThrottle={16} style={{ width, height, direction: 'rtl' }} contentContainerStyle={{ padding: 16, paddingTop: top + 16, paddingBottom: bottom, gap: 10 }}>
      <View style={{ gap: 2 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 21, textAlign: 'right' }}>{page.title}</Text>
        {page.refs.length ? <Reference sources={[{ line: 'مصدر السنة', quotes: page.refs }]} palette={palette} /> : null}
      </View>
      {page.chapters.map(chapter => <ChapterCard key={chapter.name} chapter={chapter} palette={palette} />)}
    </ScrollView>
  );
}

function Contents({ open, onClose, startAt, palette }: { open: boolean; onClose: () => void; startAt?: string; palette: Palette }) {
  const sheet = useRef<Scroller>(null);
  return (
    <Sheet open={open} onClose={onClose} palette={palette} tall>
      <ScrollView ref={sheet} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 24 }}>
        <View style={{ gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 21, textAlign: 'right' }}>الفهرس</Text>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>أبواب صحيح البخاري، بترتيبه</Text>
        </View>
        {storyChapterList().map(chapter => (chapter.name === startAt
          ? <View key={`${chapter.name}*`} onLayout={event => sheet.current?.scrollTo({ y: event.nativeEvent.layout.y, animated: false })}>
            <FoldedChapterCard chapter={chapter} palette={palette} startOpen onLeave={onClose} />
          </View>
          : <FoldedChapterCard key={chapter.name} chapter={chapter} palette={palette} onLeave={onClose} />))}
      </ScrollView>
    </Sheet>
  );
}

const STORY_TEXT = new Map<string, string>();
const textOf = (story: AppStory) => { let text = STORY_TEXT.get(story.slug); if (text === undefined) STORY_TEXT.set(story.slug, text = storySearchText(story)); return text; };

function Found({ query, palette }: { query: string; palette: Palette }) {
  const chapters = storyChapterList().filter(chapter => holdsTerms(chapter.name, query));
  const stories = allStories().filter(story => storyMatch(JSON.stringify(['EVENT', story.slug]), textOf(story), query));
  if (!chapters.length && !stories.length) return <Empty text="لا قصة ولا باب فيه هذه الكلمات" palette={palette} />;
  return (
    <>
      {chapters.map(chapter => <ChapterCard key={chapter.name} chapter={chapter} palette={palette} />)}
      {stories.length > 0 && <Card palette={palette} pad={[4, 14]} gap={0}>
        {stories.map((story, i) => <StoryRow key={story.slug} name={story.name} slug={story.slug} palette={palette} top={i > 0} />)}
      </Card>}
    </>
  );
}

export default function StoriesScreen() {
  const palette = usePalette();
  const bottom = useTabBarSpace();
  const barSpace = useTopBarSpace();
  const [topSpace, setUnder] = useUnderBarSpace();
  const { chapter } = useLocalSearchParams<{ chapter?: string }>();
  const [contents, setContents] = useState(Boolean(chapter));
  const [startAt, setStartAt] = useState(chapter);
  useAdjustOn([chapter], () => {
    if (!chapter) return;
    setStartAt(chapter);
    setContents(true);
  });
  useOnChange([chapter], () => { if (chapter) router.setParams({ chapter: undefined }); });
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const pages = storyPageList();
  const [at, setAt] = useState(0);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const list = useRef<FlatList<StoriesPage>>(null);
  const progress = useSharedValue(0);
  const shown = useRef(0);
  const scrollers = useRef(new Map<PageKey, Scroller>()).current;
  const settle = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    const index = Math.round(Math.abs(event.nativeEvent.contentOffset.x) / width);
    if (index === shown.current || index < 0 || index >= pages.length) return;
    shown.current = index;
    setCompact(false);
    setAt(index);
  }, [width, pages]);
  const web = useWebScrollEnd(settle, width);
  const go = useCallback((index: number) => {
    shown.current = index;
    setAt(index);
    setCompact(false);
    web.moved();
    list.current?.scrollToIndex({ index, animated: true });
  }, [web]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في قصص السيرة', label: 'ابحث في قصص السيرة' }}>
        <IconButton name="الفهرس" Icon={List} label="الفهرس" onPress={() => { setStartAt(undefined); setContents(true); }} size="bar" />
      </TopBar>
      {typed ? (
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: barSpace + 16, paddingBottom: bottom, gap: 10 }}>
          <Found query={typed} palette={palette} />
        </ScrollView>
      ) : <>
      <UnderBar leaves onHeight={setUnder}>
      <StripTabs labels={pages.map(page => page.label)} names={pages.map(page => page.title)} at={at} onPick={go} progress={progress} palette={palette} />
      </UnderBar>
      <View style={{ flex: 1, direction: 'ltr' }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
        {width > 0 && (
          <FlatList ref={list} data={pages} horizontal inverted pagingEnabled showsHorizontalScrollIndicator={false} initialScrollIndex={Math.min(at, pages.length - 1)}
            keyExtractor={page => String(page.key)} getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            extraData={{ palette, topSpace, bottom }} onMomentumScrollEnd={settle} onScrollBeginDrag={() => setCompact(false)} onScroll={event => { progress.set(Math.abs(event.nativeEvent.contentOffset.x) / width); web.scrolled(event); }} scrollEventThrottle={16} onScrollToIndexFailed={() => {}}
            renderItem={({ item }) => <YearPage page={item} width={width} height={height} top={topSpace} bottom={bottom} palette={palette} scrollers={scrollers} />} />
        )}
      </View>
      </>}
      <Contents open={contents} onClose={() => setContents(false)} startAt={startAt} palette={palette} />
    </View>
  );
}
