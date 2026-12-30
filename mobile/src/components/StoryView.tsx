import { Fragment, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { CardWithRow } from '@/ui/Card';
import { PassageSave, SharedCard, ShareHead } from '@/ui/CardShare';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { openSahih, watchStory } from '@/lib/ways';
import { useLinked } from '@/lib/linksOff';
import type { AppReport, AppStory } from '@shared/stories/story';
import { People } from '@/components/battles/BattleParts';
import Parted from '@/ui/Parted';
import PostHead from '@/ui/PostHead';
import { Layers } from 'lucide-react-native';
import { Report, ReportScene, reportSource, StoryAyat, StoryAyatOthers, StoryShare } from '@/components/stories/StoryParts';
import { drawnReport, reportHadith, reportLines, reportSlots, speakerChip, storyReportItem } from '@shared/stories/story';
import OpenButton from '@/ui/OpenButton';
import type { Saves } from '@/ui/SaveButton';
import { SahihBab } from '@/components/Sahih';
import { sahihIndex } from '@/lib/sahih';
import { scenesOfStory } from '@/lib/links';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';
import type { DrawMode } from '@shared/hadith';
import HadithModes from '@/components/HadithModes';
import { StoryHero } from '@/components/Hero';
import PictureTitle from '@/components/stories/PictureTitle';

const PICTURE_SHAPE = 2.1;
const ONE_LINE_TITLE = 22;

export function StoryView({ story, palette, textOnly, toTop }: { story: AppStory; palette: Palette; textOnly?: boolean; toTop?: () => void }) {
  const [main, ...rest] = story.reports;
  const placeRefs = story.place ? story.place.refs.map(citeSource) : [];
  const place = sourcesOf(uniqueSources(placeRefs));
  const drawn = !textOnly && !!main && drawnReport(main);
  const [mode, setMode] = useState<DrawMode>('drawing');
  const toMode = (to: DrawMode) => { setMode(to); toTop?.(); };
  const watch = () => watchStory(story.slug);
  const lines = drawn ? reportLines(main) : [];
  const slots = reportSlots(lines, palette.slots.length);
  const colour = (speaker: string) => palette.slots[slots.get(speaker) ?? 0];
  const tints = new Map(lines.flatMap(line => (line.agent && line.speaker ? [[line.agent, colour(line.speaker)] as const] : [])));
  const more = [...new Set(lines.flatMap(line => (line.kind === 'turn' && line.speaker && !line.agent ? [line.speaker] : [])))]
    .map(name => ({ name: speakerChip(main, name), tint: colour(name) }));
  const drawing = drawn && mode === 'drawing';
  const linked = useLinked();
  const hadith = main ? reportHadith(main) : undefined;
  const opens = !!hadith && linked;
  const press = opens ? { onPress: () => openSahih(hadith.book, hadith.n), accessibilityHint: `يفتح ${main.cite}` } : {};
  const saves = { kind: 'sira', item: story.slug, text: story.name } as const;
  const card = main && (drawn ? (
    <CardWithRow {...press} palette={palette} pad={16} gap={0} uncapped={opens ? undefined : 'home'} lead={opens ? <HadithOpen report={main} /> : undefined} source={reportSource(main, drawing, placeRefs)} row={<><HadithModes mode={mode} onMode={toMode} onWatch={watch} /><View style={{ flex: 1 }} /><PassageSave saves={saves} /><StoryShare story={story} report={main} palette={palette} /></>}>
      {drawing ? <ReportScene report={main} slots={slots} palette={palette} selectable={!opens} /> : <Report report={main} palette={palette} plain selectable={!opens} />}
    </CardWithRow>
  ) : (
    <SharedCard {...press} palette={palette} pad={16} gap={0} uncapped={opens ? undefined : 'home'} lead={opens ? <HadithOpen report={main} /> : undefined} source={reportSource(main, false, placeRefs)}
      shareLabel={`شارك ${story.name}`} saves={saves} shareHead={<ShareHead title={story.name} sub={main.cite} palette={palette} />}>
      <Report report={main} palette={palette} plain selectable={!opens} />
    </SharedCard>
  ));
  const people = story.people.length + more.length > 0;
  return <>
    {textOnly ? <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 28, textAlign: 'right' }}>{story.name}</Text> : (
      <View style={{ marginHorizontal: -PAGE_GUTTER }}>
        <PictureTitle chapter={story.chapter} shape={PICTURE_SHAPE} inset={PAGE_GUTTER} palette={palette}>
          <Text accessibilityRole="header" style={{ color: palette.ink, ...(story.name.length > ONE_LINE_TITLE ? { fontSize: 30, lineHeight: 44 } : { fontSize: 38, lineHeight: 56 }), textAlign: 'right' }}>{story.name}</Text>
        </PictureTitle>
      </View>
    )}
    {!textOnly ? <StoryHero slug={story.slug} palette={palette} /> : null}
    {drawn ? <HadithModes mode={mode} onMode={setMode} onWatch={watch} /> : null}
    {card}
    {people || story.place || hadith ? (
      <View style={{ gap: 6 }}>
        {people ? <People people={story.people} {...(drawing ? { tints, more } : {})} palette={palette} /> : null}
        {story.place ? <Text style={{ color: palette.muted, fontSize: 16, textAlign: 'right' }}>{story.place.value}</Text> : null}
        {!main && place.length ? <SourceLine named={place} sources={place} palette={palette} /> : null}
        {hadith ? <>
          <SahihBab book={sahihIndex(hadith.book)} n={hadith.n} palette={palette} />
          <Text style={{ color: palette.muted, fontSize: 16, textAlign: 'right' }}>{main.cite}</Text>
        </> : null}
      </View>
    ) : null}
    {story.ayat.map(ayat => (
      <Fragment key={ayat.from}>
        <CardWithRow uncapped="home" palette={palette}><StoryAyat ayat={ayat} palette={palette} alone /></CardWithRow>
        <StoryAyatOthers ayat={ayat} palette={palette} />
      </Fragment>
    ))}
    {linked && !textOnly ? scenesOfStory(story).map((id, i) => <SceneLinkCard key={id} id={id} palette={palette} headed={i === 0} />) : null}
    {rest.length ? (
      <View style={{ gap: 14 }}>
        <PostHead Icon={Layers} title={rest.length === 1 ? 'رواية أخرى في الكتاب' : 'روايات أخرى في الكتاب'} palette={palette} />
        {rest.map((report, i) => {
          const hadith = reportHadith(report);
          const opens = !!hadith && linked;
          const saves: Saves = hadith ? { kind: hadith.book, item: String(hadith.n), text: report.cite }
            : { kind: 'story-report', item: storyReportItem(story, i + 1), text: `${story.name}، ${report.cite}` };
          return <Parted key={`${report.url} ${i}`} line={i > 0}><SharedCard palette={palette} pad={16} gap={0} source={reportSource(report)} uncapped={opens ? undefined : 'home'} lead={opens ? <HadithOpen report={report} /> : undefined}
            onPress={hadith ? () => openSahih(hadith.book, hadith.n) : undefined} accessibilityHint={hadith ? `يفتح ${report.cite}` : undefined}
            shareLabel={`شارك ${report.cite}`} saves={saves} shareHead={<ShareHead title={story.name} sub={report.cite} palette={palette} />}>
            <Report report={report} palette={palette} plain selectable={!hadith} />
          </SharedCard></Parted>;
        })}
      </View>
    ) : null}
  </>;
}

function HadithOpen({ report }: { report: AppReport }) {
  const hadith = reportHadith(report);
  return hadith ? <OpenButton label={`افتح ${report.cite}`} onPress={() => openSahih(hadith.book, hadith.n)} /> : null;
}
