import { memo, useMemo, useRef, useState, useSyncExternalStore, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Bookmark, Lightbulb, LightbulbOff, NotebookPen, Send } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePageScroll, usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Pager from '@/ui/Pager';
import { AYAH_INDEX, AYAH_ORDER } from '@/lib/ayahOrder';
import IconButton from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import PostHead from '@/ui/PostHead';
import { CardWithRow } from '@/ui/Card';
import { DoorWall } from '@/ui/SectionDoors';
import OpenPart from '@/ui/OpenPart';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { savedMarks, toggleAyahBookmark } from '@shared/ayahBookmarks';
import { ayahBookmarkId, ayahHref, forgotWord, readAyahMarks, subscribeAyahMarks, toggleForgotten } from '@shared/ayahMarks';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { juzOf } from '@shared/quran/juz';
import { ayahDoors } from '@/lib/ayahDoors';
import { useAyahSections } from '@/lib/ayahFeatures';
import { ayahCounts, ayahMushafWords, ayahText, pageOfAyah } from '@/lib/mushaf';
import { openMushaf, goTo } from '@/lib/ways';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { type Palette } from '@/lib/theme';
import LitAyat from '@/components/quran/text/LitAyat';
import { GuideStop } from '@/components/HubGuide';
import NoteSheet from '@/components/NoteSheet';
import { shareAyah } from '@/components/AyahShare';

export default function AyahScreen() {
  const params = useLocalSearchParams<{ key?: string }>();
  const key = params.key ?? '1:1';
  const tafsir = useAyahSections(key).some(section => section.id === 'tafsir');
  useStepDone('ayah', !tafsir);
  const { palette, pages, atHead } = usePicturePage('mushaf', key);
  const [noting, setNoting] = useState<string | null>(null);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} />
      <Pager data={AYAH_ORDER} index={AYAH_INDEX.get(key) ?? 0} keyOf={each => each}
        onIndex={i => router.setParams({ key: AYAH_ORDER[i] })}
        renderPage={ayah => (
          <AyahPage ayah={ayah} here={ayah === key} palette={palette} pages={pages} onNote={setNoting} />
        )} />
      <NoteSheet ayah={noting} onClose={() => setNoting(null)} palette={palette} />
    </PicturePage>
  );
}

const AyahPage = memo(function AyahPage({ ayah: key, here, palette, pages, onNote }: { ayah: string; here: boolean; palette: Palette; pages: ReturnType<typeof usePicturePage>['pages']; onNote: (ayah: string) => void }) {
  const onScroll = usePageScroll(pages, key);
  const bottom = useTabBarSpace();
  const [surah, number] = key.split(':').map(Number);
  const sections = useAyahSections(key);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const doors = useMemo(() => ayahDoors(key, sections).map(door => (here && door.art === 'tafsir'
    ? { ...door, within: (shown: ReactNode) => <GuideStop step="ayah" scroll={scroll} lights="this">{shown}</GuideStop> } : door)), [key, sections, here]);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const due = useSyncExternalStore(subscribeAyahMarks, readAyahMarks);
  const saved = bookmarks.some(item => item.id === ayahBookmarkId(key));
  const forgot = !!due[key];
  const note = notes[key]?.text;
  const place = `الآية ${num(number)} من ${num(ayahCounts.get(surah) ?? number)}، الجزء ${num(juzOf(key))}، الصفحة ${num(pageOfAyah(key) ?? 0)}`;
  const title = `${surahName(surah)} ${num(number)}`;
  return (
    <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
      <PageHead art="mushaf" title={title} palette={palette} />
      <CardWithRow uncapped="home" palette={palette} pad={0} gap={0} clip bleed foot={<Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right', paddingHorizontal: 14, paddingBottom: 4 }}>{place}</Text>}
        whole={null}
        row={<>
          <IconButton name="نسيت" Icon={forgot ? LightbulbOff : Lightbulb} label={forgot ? 'تذكّرتها' : 'نسيت الآية'} on={forgot} onPress={() => toggleForgotten(key)} />
          <IconButton name={saved ? 'محفوظة' : 'احفظ'} Icon={Bookmark} label={saved ? 'أزلها من المحفوظات' : 'احفظ الآية'} on={saved} fill onPress={() => toggleAyahBookmark(key, ayahText(key), ayahHref(key), savedMarks(bookmarks))} />
          <IconButton name={note ? 'تدوينتك' : 'دوّن'} Icon={NotebookPen} label={note ? 'ما دوّنته عن الآية' : 'دوّن عن الآية'} on={!!note} onPress={() => onNote(key)} />
          <IconButton name="شارك" Icon={Send} label="شارك" onPress={() => shareAyah(key, palette, note)} />
        </>}>
        <OpenPart onPress={() => openMushaf(key)} hint={`يفتح ${title} في المصحف`} style={{ padding: 14 }}><LitAyat ayat={[{ key, words: ayahMushafWords(key), lit: [], number, forgot: at => forgotWord(due, key, at), saved }]} menu={key} palette={palette} /></OpenPart>
      </CardWithRow>
      {note ? (
        <View style={{ gap: 4 }}>
          <PostHead Icon={NotebookPen} title="ما دوّنته" palette={palette} />
          <CardWithRow palette={palette} pad={[10, 14]} onPress={() => onNote(key)} accessibilityHint="عدّل ما دوّنته" lead={<OpenButton label="عدّل ما دوّنته" onPress={() => onNote(key)} />}>
            <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{note}</Text>
          </CardWithRow>
        </View>
      ) : null}
      <DoorWall doors={doors} palette={palette} />
    </ScrollView>
  );
});
