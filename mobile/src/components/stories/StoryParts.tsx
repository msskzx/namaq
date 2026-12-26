import { useState } from 'react';
import { View } from 'react-native';
import { drawnReport, rangeName, whenName, type AppReport, type AppStory, type AppStoryAyat } from '@shared/stories/story';
import { DrawnReport, scenePictures } from '@/components/HadithScene';
import HadithVideo from '@/components/HadithVideo';
import { SahihWords } from '@/components/Sahih';
import { reportWords } from '@shared/hadith/reportText';
import { ChevronLeft, Send } from 'lucide-react-native';
import { openStory } from '@/lib/ways';
import TapRow from '@/ui/TapRow';
import IconButton from '@/ui/IconButton';
import { shareCard, type SharePaged } from '@/lib/shareImage';
import { UI_FONT_BOLD } from '@/lib/theme';
import { Text } from '@/ui/Text';
import { LeadLink } from '@/ui/ExternalLink';
import Folded from '@/ui/Folded';
import { AyatRange } from '@/components/AyahLines';
import { Readings, Refs } from '@/components/battles/BattleParts';
import { sourcesOf } from '@/ui/SourceLine';
import { PictureRefs } from '@/ui/CardShare';
import { citeSource, uniqueSources, type QuizSource } from '@shared/quiz/sources';
import type { Palette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';

export function Report({ report, palette, plain, selectable = true }: { report: AppReport; palette: Palette;
  plain?: boolean; selectable?: boolean }) {
  const { isnad, words } = reportWords(report);
  return (
    <View style={{ gap: 12 }}>
      <SahihWords {...(isnad ? { chain: isnad } : {})} words={words} palette={palette} big selectable={selectable} />
      {plain ? (report.grading ? <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 22, textAlign: 'right' }}>{report.grading}</Text> : null)
        : <LeadLink lead={report.grading ? `${report.grading} ·` : undefined} url={report.url} color={palette.muted} lineHeight={22}>{report.cite}</LeadLink>}
    </View>
  );
}

export function StoryAyat({ ayat, palette, folded = false, alone = false }: { ayat: AppStoryAyat; palette: Palette;
  folded?: boolean; alone?: boolean }) {
  return (
    <View style={{ gap: 6 }}>
      <Folded credit={`${ayat.label}: ${rangeName(ayat.from, ayat.to)}`} startOpen={!folded} bare={alone} palette={palette}>
        <AyatRange from={ayat.from} to={ayat.to} palette={palette} />
      </Folded>
      <Refs refs={ayat.refs} palette={palette} />
      {!alone && <StoryAyatOthers ayat={ayat} palette={palette} />}
    </View>
  );
}

export const StoryAyatOthers = ({ ayat, palette }: { ayat: AppStoryAyat; palette: Palette }) =>
  ayat.others ? <Readings values={[{ value: null, refs: [], others: ayat.others }]} palette={palette} /> : null;

export const reportSource = (report: AppReport, drawing = false, also: QuizSource[] = []) =>
  sourcesOf(uniqueSources([
    citeSource({ text: '', cite: report.cite, url: report.url }),
    ...also,
    ...(drawing ? witnessSources(report) : []),
  ]));

export const witnessSources = (report: AppReport): QuizSource[] =>
  report.moments.flatMap(moment => moment.turns ?? []).flatMap(turn => (turn.witness ? [citeSource(turn.witness)] : []));

export function ReportScene({ report, slots, palette, selectable = true }: { report: AppReport; slots?: Map<string, number>; palette: Palette; selectable?: boolean }) {
  return (
    <View style={{ gap: 10 }}>
      <DrawnReport report={report} {...(slots ? { slots } : {})} chips={!slots} palette={palette} selectable={selectable} />
      {report.grading ? <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 22, textAlign: 'right' }}>{report.grading}</Text> : null}
    </View>
  );
}

function storyPictures(story: AppStory, report: AppReport, palette: Palette): SharePaged {
  return scenePictures({
    report,
    palette,
    head: <Text style={{ color: palette.ink, fontSize: 22, fontFamily: UI_FONT_BOLD, lineHeight: 36, textAlign: 'right' }}>{story.name}</Text>,
    foot: <PictureRefs sources={reportSource(report, true)} palette={palette} />,
  });
}

export function StoryShare({ story, report, palette }: { story: AppStory; report: AppReport; palette: Palette }) {
  const [filming, setFilming] = useState(false);
  const filmable = drawnReport(report);
  return (
    <>
      <IconButton name="شارك" Icon={Send} label={`شارك ${story.name}`} onPress={() => shareCard({ content: () => null, paged: () => storyPictures(story, report, palette),
        ...(filmable ? { onVideo: () => setFilming(true) } : {}) })} />
      {filmable ? <HadithVideo told={report} title={story.name} source={report.cite} open={filming} onClose={() => setFilming(false)} palette={palette} /> : null}
    </>
  );
}

export function StoryLinkRow({ story, palette, first = false, cited = true }: { story: AppStory; palette: Palette;
  first?: boolean;
  cited?: boolean }) {
  const line = [whenName(story), cited && story.reports[0]?.cite].filter(Boolean).join(' · ');
  const linked = useLinked();
  if (!linked) return (
    <View style={{ gap: 2, paddingVertical: 8, ...(first ? {} : { borderTopWidth: 1, borderColor: `${palette.rule}70` }) }}>
      <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{story.name}</Text>
      {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
    </View>
  );
  return (
    <TapRow onPress={() => openStory(story.slug)} role="link" label={story.name}
      style={{ alignItems: 'center', gap: 8, paddingVertical: 8, ...(first ? {} : { borderTopWidth: 1, borderColor: `${palette.rule}70` }) }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{story.name}</Text>
        {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </TapRow>
  );
}
