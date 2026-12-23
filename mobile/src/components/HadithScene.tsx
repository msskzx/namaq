import type { ReactNode } from 'react';
import { View } from 'react-native';
import { bubbleSides, sceneSpeakers, speakerLabel, type SceneLine } from '@shared/hadith';
import { sceneText, type SceneBlock, type Told } from '@shared/hadith/reportText';
import Bubble from '@/ui/Bubble';
import ColourKey from '@/ui/ColourKey';
import IsnadText from '@/ui/IsnadText';
import Preserved from '@/ui/Preserved';
import type { Palette } from '@/lib/theme';
import type { SharePaged } from '@/lib/shareImage';
import { reportSlots } from '@shared/stories/story';

const body = (palette: Palette) => ({ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' as const });

function sceneBlocks(lines: SceneLine[], blocks: SceneBlock[], slots: Map<string, number>, palette: Palette, selectable = true): { line: number; node: ReactNode }[] {
  const sides = bubbleSides(lines);
  const colourOf = (speaker?: string) => palette.slots[slots.get(speaker ?? '') ?? 0];
  return blocks.map(block => ({ line: block.line, node: block.kind === 'narration' ? (
    <View key={block.line} style={{ paddingHorizontal: 4 }}>
      <Preserved inline passage={block.text} quran={palette.quote} selectable={selectable} style={body(palette)} />
    </View>
  ) : (
    <Bubble key={block.line} colour={colourOf(block.speaker)} start={!sides[block.line]} lead={block.lead} palette={palette} selectable={selectable}>
      <Preserved inline passage={block.text} quran={palette.quote} selectable={selectable} style={body(palette)} />
    </Bubble>
  ) }));
}

function SceneKey({ lines, slots, palette }: { lines: SceneLine[]; slots: Map<string, number>; palette: Palette }) {
  const agents = new Map(lines.filter(line => line.kind === 'turn' && line.speaker).map(line => [line.speaker!, line.agent]));
  const colourOf = (speaker?: string) => palette.slots[slots.get(speaker ?? '') ?? 0];
  const people = sceneSpeakers(lines);
  return <ColourKey items={people.map(({ speaker }) => ({ key: speaker, label: speakerLabel(speaker, agents.get(speaker)), colour: colourOf(speaker) }))} palette={palette} />;
}

export function ReportChips({ report, palette }: { report: Told; palette: Palette }) {
  const { lines } = sceneText(report);
  return <SceneKey lines={lines} slots={reportSlots(lines, palette.slots.length)} palette={palette} />;
}

type Drawn = { report: Told; slots?: Map<string, number>; palette: Palette };

export function DrawnReport({ report, slots, palette, chips = true, selectable = true }: Drawn & { chips?: boolean; selectable?: boolean }) {
  const { isnad, lines, blocks } = sceneText(report);
  const shown = slots ?? reportSlots(lines, palette.slots.length);
  return (
    <View style={{ gap: 10 }}>
      {chips ? <SceneKey lines={lines} slots={shown} palette={palette} /> : null}
      {isnad ? <IsnadText isnad={isnad} palette={palette} selectable={selectable} /> : null}
      {sceneBlocks(lines, blocks, shown, palette, selectable).map(block => block.node)}
    </View>
  );
}

export function scenePictures({ report, palette, head, foot }: Omit<Drawn, 'slots'> & { head: ReactNode; foot?: ReactNode }): SharePaged {
  const { isnad, lines, blocks: told, tailLine } = sceneText(report);
  const slots = reportSlots(lines, palette.slots.length);
  const blocks = sceneBlocks(lines, told, slots, palette);
  const tail = tailLine === undefined ? -1 : blocks.findIndex(block => block.line >= tailLine);
  return {
    head: <View style={{ gap: 10 }}>{head}<SceneKey lines={lines} slots={slots} palette={palette} /></View>,
    blocks: [...(isnad ? [<IsnadText key="isnad" isnad={isnad} palette={palette} />] : []), ...blocks.map(block => block.node)],
    ...(tail > 0 ? { tailFrom: tail + (isnad ? 1 : 0) } : {}),
    ...(foot ? { foot } : {}),
  };
}
