import { View } from 'react-native';
import { bubbleSides, sceneSpeakers, splitLead, PROPHET_AGENT, PROPHET_LABEL, type SceneLine } from '@shared/hadith';
import { Text } from '@/ui/Text';
import Bubble from '@/ui/Bubble';
import Chip from '@/ui/Chip';
import type { Palette } from '@/lib/theme';

const body = (palette: Palette) => ({ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' as const });

const named = (speaker: string, agent?: string) => (agent === PROPHET_AGENT ? PROPHET_LABEL : speaker);

export function sceneBlocks(lines: SceneLine[], slots: Map<string, number>, palette: Palette): { line: number; node: React.ReactNode }[] {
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

export function SceneKey({ lines, slots, palette }: { lines: SceneLine[]; slots: Map<string, number>; palette: Palette }) {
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

export default function HadithScene({ lines, slots, palette }: { lines: SceneLine[]; slots: Map<string, number>; palette: Palette }) {
  return <View style={{ gap: 10 }}>{sceneBlocks(lines, slots, palette).map(block => block.node)}</View>;
}
