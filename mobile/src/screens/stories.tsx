import { useCallback, useDeferredValue, useRef, useState } from 'react';
import { FlatList, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { ChevronDown, ChevronLeft, ChevronUp, List } from 'lucide-react-native';
import type { StoriesPage, StoryChapter } from '@shared/stories/pages';
import { CHAPTER_BATTLE } from '@shared/stories/chapterBattles';
import { searchStories } from '@shared/stories/searchStories';
import { nameSearch } from '@shared/search/names';
import Empty from '@/ui/Empty';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import SectionBar from '@/ui/SectionBar';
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
import { storyChapterList, storyTabList } from '@/lib/stories';
import { GuideDot } from '@/components/HubGuide';
import ChapterTile from '@/components/stories/ChapterTile';
import { DOOR_GAP } from '@/ui/PictureDoor';
import { inRows, TileRow, useTileColumns } from '@/ui/PictureTile';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useWebScrollEnd } from '@/lib/hooks/useWebScrollEnd';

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

function FoldedChapterCard({ chapter, palette, onLeave }: { chapter: StoryChapter; palette: Palette; onLeave: () => void }) {
  const [open, setOpen] = useState(false);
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

const ChapterRow = ({ chapters, first = false }: { chapters: StoryChapter[]; first?: boolean }) => <TileRow>{chapters.map((chapter, i) => <View key={chapter.name}><ChapterTile chapter={chapter} />{first && i === 0 && <GuideDot step="story" at="under" lights="down" />}</View>)}</TileRow>;

function YearPage({ page, here, width, height, top, bottom, palette }: { page: StoriesPage; here: boolean; width: number; height: number; top: number; bottom: number; palette: Palette }) {
  const shrink = useShrinkOnScroll();
  const columns = useTileColumns();
  return (
    <FlatList data={inRows(page.chapters, columns)} keyExtractor={([{ name }]) => name} onScroll={shrink} scrollEventThrottle={16} style={{ width, height, direction: 'rtl' }}
      contentContainerStyle={{ padding: 16, paddingTop: page.key === 'all' ? top : top + 16, paddingBottom: bottom, gap: DOOR_GAP }}
      ListHeaderComponent={page.key === 'all' ? undefined : (
        <View style={{ gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 21, textAlign: 'right' }}>{page.title}</Text>
          {page.refs.length ? <Reference sources={[{ line: 'مصدر السنة', quotes: page.refs }]} palette={palette} /> : null}
        </View>
      )}
      initialNumToRender={4} windowSize={5} extraData={here} renderItem={({ item, index }) => <ChapterRow chapters={item} first={here && index === 0} />} />
  );
}

function Contents({ open, onClose, palette }: { open: boolean; onClose: () => void; palette: Palette }) {
  return (
    <Sheet open={open} onClose={onClose} palette={palette} tall title="الفهرس">
      <ScrollView contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 24 }}>
        <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>أبواب صحيح البخاري، بترتيبه</Text>
        {storyChapterList().map(chapter => <FoldedChapterCard key={chapter.name} chapter={chapter} palette={palette} onLeave={onClose} />)}
      </ScrollView>
    </Sheet>
  );
}

const chaptersNamed = nameSearch<StoryChapter>(({ name }) => [name]);

function Found({ query, palette }: { query: string; palette: Palette }) {
  const columns = useTileColumns();
  const chapters = chaptersNamed(storyChapterList(), query);
  const stories = searchStories(allStories(), query);
  if (!chapters.length && !stories.length) return <Empty text="لا قصة ولا باب فيه هذه الكلمات" palette={palette} />;
  return (
    <>
      <View style={{ gap: DOOR_GAP }}>
        {inRows(chapters, columns).map(row => <ChapterRow key={row[0].name} chapters={row} />)}
      </View>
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
  const [contents, setContents] = useState(false);
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const pages = storyTabList();
  const [at, setAt] = useState(0);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const list = useRef<FlatList<StoriesPage>>(null);
  const progress = useSharedValue(0);
  const shown = useRef(0);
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
        <IconButton name="الفهرس" Icon={List} label="الفهرس" onPress={() => setContents(true)} size="bar" />
      </TopBar>
      {typed ? (
        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: barSpace + 16, paddingBottom: bottom, gap: 10 }}>
          <Found query={typed} palette={palette} />
        </ScrollView>
      ) : <>
      <UnderBar onHeight={setUnder} style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <SectionBar titles={pages.map(page => page.label)} names={pages.map(page => page.title)} on={pages[at].label} progress={progress} label="السنوات" palette={palette} onPress={label => go(pages.findIndex(page => page.label === label))} />
      </UnderBar>
      <View style={{ flex: 1, direction: 'ltr' }} onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
        {width > 0 && (
          <FlatList ref={list} data={pages} horizontal inverted pagingEnabled showsHorizontalScrollIndicator={false} initialScrollIndex={Math.min(at, pages.length - 1)}
            keyExtractor={page => String(page.key)} getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            initialNumToRender={1} windowSize={3} extraData={{ palette, topSpace, bottom, at }} onMomentumScrollEnd={settle} onScrollBeginDrag={() => setCompact(false)} onScroll={event => { progress.set(Math.abs(event.nativeEvent.contentOffset.x) / width); web.scrolled(event); }} scrollEventThrottle={16} onScrollToIndexFailed={() => {}}
            renderItem={({ item, index }) => <YearPage page={item} here={index === at} width={width} height={height} top={topSpace} bottom={bottom} palette={palette} />} />
        )}
      </View>
      </>}
      <Contents open={contents} onClose={() => setContents(false)} palette={palette} />
    </View>
  );
}
