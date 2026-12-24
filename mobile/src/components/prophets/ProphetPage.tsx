import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { DRAWING_OR_TEXT, type DrawingOrText } from '@shared/drawingText';
import { num } from '@shared/quran/arabicNumber';
import { prophetName, type Prophet } from '@shared/quran/prophets';
import type { ToldScene, ToldStory } from '@shared/quran/prophets/told';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { Text } from '@/ui/Text';
import Button, { Row } from '@/ui/Button';
import { ShareHead, SharedCard } from '@/ui/CardShare';
import OpenButton from '@/ui/OpenButton';
import PageTitle from '@/ui/PageTitle';
import Ring from '@/ui/Ring';
import Tabs from '@/ui/Tabs';
import TapRow from '@/ui/TapRow';
import { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import { SahihHadithView } from '@/components/Sahih';
import { useShrinkOnScroll } from '@/lib/chrome';
import { sahihIndex, useLinkedHadith } from '@/lib/sahih';
import { usePalette, type Palette } from '@/lib/theme';
import { openMushaf, openProphetScene, openSahih } from '@/lib/ways';
import PictureBand from './PictureBand';
import { coverPicture, sceneName, scenePicture } from './pictures';
import { placeName, SceneInText, SceneSheet, sceneTitle } from './SceneText';

function SceneRow({ slug, scene, at, palette }: { slug: string; scene: ToldScene; at: number; palette: Palette }) {
  return (
    <TapRow onPress={() => openProphetScene(slug, at)} role="link" hint="يفتح المشهد" style={{ alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: at ? 1 : 0, borderColor: `${palette.rule}70` }}>
      <Ring size={32} palette={palette}><Text style={{ color: palette.muted, fontSize: 14 }}>{num(at + 1)}</Text></Ring>
      <View style={{ flex: 1 }}><QuranWord>{sceneTitle(scene)}</QuranWord></View>
      {scene.drawn ? <PictureBand picture={scenePicture(slug, scene)} shape={PICTURE_SHAPE} width={72} radius={8} /> : <ChevronLeft size={18} color={palette.muted} />}
    </TapRow>
  );
}

function Hadith({ n, palette }: { n: number; palette: Palette }) {
  const hadith = useLinkedHadith('bukhari', n);
  if (!hadith) return null;
  const book = sahihIndex('bukhari');
  const name = `${book.title} ${num(n)}`;
  const open = () => openSahih('bukhari', n);
  return (
    <SharedCard uncapped="home" palette={palette} pad={14} shareLabel={`شارك ${name}`} shareHead={<ShareHead title={name} palette={palette} />} saves={{ kind: book.slug, item: String(n), text: name }}
      lead={<OpenButton label={`افتح ${name}`} onPress={open} palette={palette} />}>
      <SahihHadithView book={book} hadith={hadith} palette={palette} onOpen={open} hint={`يفتح ${name}`} />
    </SharedCard>
  );
}

const Part = ({ title, palette, children }: { title: string; palette: Palette; children: React.ReactNode }) => (
  <View style={{ gap: 12 }}>
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 21, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
    {children}
  </View>
);

export default function ProphetPage({ prophet, story }: { prophet: Prophet; story: ToldStory }) {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const [view, setView] = useState<DrawingOrText>('drawing');
  const [others, setOthers] = useState<ToldScene>();
  const [open, setOpen] = useState(false);
  const { slug } = prophet;
  return (
    <>
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}>
        <PictureBand picture={coverPicture(slug)} shape={PICTURE_SHAPE} />
        <View style={{ padding: 16, gap: 12 }}>
          <PageTitle text={prophetName(prophet)} />
          <Tabs palette={palette} label="كيف تُعرض القصة" value={view} onChange={setView} options={DRAWING_OR_TEXT} fill />
          {view === 'drawing'
            ? <View>{story.scenes.map((scene, i) => <SceneRow key={sceneName(scene)} slug={slug} scene={scene} at={i} palette={palette} />)}</View>
            : <View style={{ gap: 26, paddingTop: 6 }}>{story.scenes.map(scene => <SceneInText key={sceneName(scene)} scene={scene} palette={palette} onOthers={() => { setOthers(scene); setOpen(true); }} />)}</View>}
        </View>
        <View style={{ paddingHorizontal: 16, paddingTop: 16, gap: 28 }}>
          {story.hadith.length ? <Part title="مما قاله النبي ﷺ عنه" palette={palette}>{story.hadith.map(n => <Hadith key={n} n={n} palette={palette} />)}</Part> : null}
          <Part title="مواضع القصة في القرآن" palette={palette}>
            <Row>{story.places.map(place => {
              const [surah, from, to] = place;
              return <Button key={`${surah}:${from}`} label={placeName(place)} accessibilityLabel={`اقرأ ${placeName(place)} في المصحف`} onPress={() => openMushaf(`${surah}:${from}`, undefined, `${surah}:${to}`)} />;
            })}</Row>
          </Part>
        </View>
      </ScrollView>
      {others ? <SceneSheet scene={others} only="others" open={open} onClose={() => setOpen(false)} palette={palette} /> : null}
    </>
  );
}
