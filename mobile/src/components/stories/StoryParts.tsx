import { View } from 'react-native';
import { rangeName, reportLines, reportSlots, whenName, type AppReport, type AppStory, type AppStoryAyat } from '@shared/stories/story';
import HadithScene, { SceneKey, sceneBlocks } from '@/components/HadithScene';
import { BookMarked, ChevronLeft, Send } from 'lucide-react-native';
import { toTab } from '@/lib/ways';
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
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import type { Palette } from '@/lib/theme';
import { useLinked } from '@/lib/linksOff';

export function Tags({ story, palette }: { story: AppStory; palette: Palette }) {
  return story.tags.length ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{story.tags.join(' · ')}</Text> : null;
}

export function Report({ report, palette, plain }: { report: AppReport; palette: Palette;
  plain?: boolean }) {
  return (
    <View style={{ gap: 12 }}>
      {report.isnad ? <IsnadLine isnad={report.isnad} palette={palette} /> : null}
      {report.moments.map(moment => (
        <View key={moment.title} style={{ gap: 2 }}>
          <Text style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' }}>{moment.text}</Text>
        </View>
      ))}
      {plain ? (report.grading ? <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 22, textAlign: 'right' }}>{report.grading}</Text> : null)
        : <LeadLink lead={report.grading ? `${report.grading} ·` : undefined} url={report.url} color={palette.muted} lineHeight={22}>{report.cite}</LeadLink>}
    </View>
  );
}

export function StoryAyat({ ayat, palette, folded = false }: { ayat: AppStoryAyat; palette: Palette;
  folded?: boolean }) {
  return (
    <View style={{ gap: 6 }}>
      <Folded credit={`${ayat.label}: ${rangeName(ayat.from, ayat.to)}`} startOpen={!folded} palette={palette}>
        <AyatRange from={ayat.from} to={ayat.to} palette={palette} />
      </Folded>
      <Refs refs={ayat.refs} palette={palette} />
      {ayat.others ? <Readings values={[{ value: null, refs: [], others: ayat.others }]} palette={palette} /> : null}
    </View>
  );
}

export function IsnadLine({ isnad, palette }: { isnad: string; palette: Palette }) {
  return <Text style={{ color: palette.muted, fontSize: 15, lineHeight: 27, textAlign: 'right' }}>{isnad}</Text>;
}

export const reportSource = (report: AppReport, drawing = false) =>
  sourcesOf(uniqueSources([
    citeSource({ text: '', cite: report.cite, url: report.url }),
    ...(drawing ? report.moments.flatMap(moment => moment.turns ?? []).flatMap(turn => (turn.witness ? [citeSource(turn.witness)] : [])) : []),
  ]));

export function ReportScene({ report, slots, palette }: { report: AppReport; slots?: Map<string, number>; palette: Palette }) {
  const lines = reportLines(report);
  const shown = slots ?? reportSlots(lines, palette.slots.length);
  return (
    <View style={{ gap: 10 }}>
      {slots ? null : <SceneKey lines={lines} slots={shown} palette={palette} />}
      {report.isnad ? <IsnadLine isnad={report.isnad} palette={palette} /> : null}
      <HadithScene lines={lines} slots={shown} palette={palette} />
      {report.grading ? <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 22, textAlign: 'right' }}>{report.grading}</Text> : null}
    </View>
  );
}

function storyPictures(story: AppStory, report: AppReport, palette: Palette): SharePaged {
  const lines = reportLines(report);
  const slots = reportSlots(lines, palette.slots.length);
  const blocks = sceneBlocks(lines, slots, palette);
  const lastFrom = lines.length - (report.moments.at(-1)?.turns?.length ?? 0);
  const tailFrom = blocks.findIndex(block => block.line >= lastFrom);
  return {
    head: (
      <View style={{ gap: 10 }}>
        <Text style={{ color: palette.ink, fontSize: 22, fontFamily: UI_FONT_BOLD, lineHeight: 36, textAlign: 'right' }}>{story.name}</Text>
        <SceneKey lines={lines} slots={slots} palette={palette} />
      </View>
    ),
    blocks: [...(report.isnad ? [<IsnadLine key="isnad" isnad={report.isnad} palette={palette} />] : []), ...blocks.map(block => block.node)],
    ...(tailFrom > 0 ? { tailFrom: tailFrom + (report.isnad ? 1 : 0) } : {}),
    foot: (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <BookMarked size={15} color={palette.muted} />
        <Text style={{ color: palette.muted, fontSize: 14 }}>{report.cite}</Text>
      </View>
    ),
  };
}

export function StoryShare({ story, report, palette }: { story: AppStory; report: AppReport; palette: Palette }) {
  return <IconButton name="شارك" Icon={Send} label={`شارك ${story.name}`} onPress={() => shareCard({ content: () => null, paged: () => storyPictures(story, report, palette) })} />;
}

export function StoryLinkRow({ story, palette, first = false }: { story: AppStory; palette: Palette;
  first?: boolean }) {
  const line = [whenName(story), story.reports[0]?.cite].filter(Boolean).join(' · ');
  const linked = useLinked();
  if (!linked) return (
    <View style={{ gap: 2, paddingVertical: 8, ...(first ? {} : { borderTopWidth: 1, borderColor: `${palette.rule}70` }) }}>
      <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{story.name}</Text>
      {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
    </View>
  );
  return (
    <TapRow onPress={() => toTab({ pathname: '/story', params: { slug: story.slug } })} role="link" label={story.name}
      style={{ alignItems: 'center', gap: 8, paddingVertical: 8, ...(first ? {} : { borderTopWidth: 1, borderColor: `${palette.rule}70` }) }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{story.name}</Text>
        {line ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </TapRow>
  );
}
