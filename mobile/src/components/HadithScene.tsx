import type { ReactNode } from 'react';
import { View } from 'react-native';
import { bubbleSides, printedIsnad, sceneSpeakers, splitLead, PROPHET_AGENT, PROPHET_LABEL, type ReportView, type SceneLine } from '@shared/hadith';
import { Text } from '@/ui/Text';
import Bubble from '@/ui/Bubble';
import Chip from '@/ui/Chip';
import IsnadText from '@/ui/IsnadText';
import type { Palette } from '@/lib/theme';
import type { SharePaged } from '@/lib/shareImage';
import { reportLines, reportSlots, type AppReport } from '@shared/stories/story';

const body = (palette: Palette) => ({ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' as const });

const named = (speaker: string, agent?: string) => (agent === PROPHET_AGENT ? PROPHET_LABEL : speaker);

function sceneBlocks(lines: SceneLine[], slots: Map<string, number>, palette: Palette): { line: number; node: ReactNode }[] {
  const sides = bubbleSides(lines);
  const colourOf = (speaker?: string) => palette.slots[slots.get(speaker ?? '') ?? 0];
  return lines.flatMap((line, i) => {
    if (line.kind === 'narration') {
      const next = lines[i + 1];
      const split = next?.kind === 'turn' && next.lead === undefined ? splitLead(line.text) : { before: line.text };
      if (!split.before) return [];
      return [{ line: i, node: (
        <View key={i} style={{ paddingHorizontal: 4 }}>
          <Text style={body(palette)}>{split.before}</Text>
        </View>
      ) }];
    }
    const previous = lines[i - 1];
    const lead = line.lead ?? (previous?.kind === 'narration' ? splitLead(previous.text).lead : undefined);
    return [{ line: i, node: (
      <Bubble key={i} colour={colourOf(line.speaker)} start={!sides[i]} lead={lead} palette={palette}>
        <Text style={body(palette)}>{line.text}</Text>
      </Bubble>
    ) }];
  });
}

function SceneKey({ lines, slots, palette }: { lines: SceneLine[]; slots: Map<string, number>; palette: Palette }) {
  const agents = new Map(lines.filter(line => line.kind === 'turn' && line.speaker).map(line => [line.speaker!, line.agent]));
  const colourOf = (speaker?: string) => palette.slots[slots.get(speaker ?? '') ?? 0];
  const people = sceneSpeakers(lines);
  return people.length > 0 ? (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {people.map(({ speaker }) => (
        <Chip key={speaker} label={named(speaker, agents.get(speaker))} on lit tint={colourOf(speaker)} role="text" small palette={palette} />
      ))}
    </View>
  ) : null;
}

type Drawn = { report: ReportView | AppReport; slots?: Map<string, number>; palette: Palette };

const whole = (report: ReportView | AppReport) => ('moments' in report
  ? { isnad: report.isnad, lines: reportLines(report), tailLine: reportLines(report).length - (report.moments.at(-1)?.turns?.length ?? 0) }
  : { isnad: printedIsnad(report), lines: report.scenes.flatMap(scene => scene.lines), tailLine: undefined });

export function DrawnReport({ report, slots, palette, chips = true }: Drawn & { chips?: boolean }) {
  const { isnad, lines } = whole(report);
  const shown = slots ?? reportSlots(lines, palette.slots.length);
  return (
    <View style={{ gap: 10 }}>
      {chips ? <SceneKey lines={lines} slots={shown} palette={palette} /> : null}
      {isnad ? <IsnadText isnad={isnad} palette={palette} /> : null}
      {sceneBlocks(lines, shown, palette).map(block => block.node)}
    </View>
  );
}

export function scenePictures({ report, palette, head, foot }: Omit<Drawn, 'slots'> & { head: ReactNode; foot?: ReactNode }): SharePaged {
  const { isnad, lines, tailLine } = whole(report);
  const slots = reportSlots(lines, palette.slots.length);
  const blocks = sceneBlocks(lines, slots, palette);
  const tail = tailLine === undefined ? -1 : blocks.findIndex(block => block.line >= tailLine);
  return {
    head: <View style={{ gap: 10 }}>{head}<SceneKey lines={lines} slots={slots} palette={palette} /></View>,
    blocks: [...(isnad ? [<IsnadText key="isnad" isnad={isnad} palette={palette} />] : []), ...blocks.map(block => block.node)],
    ...(tail > 0 ? { tailFrom: tail + (isnad ? 1 : 0) } : {}),
    ...(foot ? { foot } : {}),
  };
}
