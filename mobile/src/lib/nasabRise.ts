import type { NasabNode } from '@shared/tarajimLine';

const PER_FATHER = 150;
const SHORTEST = 700;
export const LONGEST = 1700;

export type Rise = { reached: ReadonlyMap<NasabNode, number>; length: number };

export function riseOf(meeting: NasabNode): Rise {
  const reached = new Map<NasabNode, number>();
  const read = (node: NasabNode, above: number): number => {
    const below = Math.max(0, ...node.children.map(child => read(child, above + 1) + 1));
    reached.set(node, above + below ? below / (above + below) : 1);
    return below;
  };
  const fathers = read(meeting, 0);
  const length = Math.min(LONGEST, Math.max(SHORTEST, fathers * PER_FATHER));
  return { reached: new Map([...reached].map(([node, share]) => [node, share * length])), length };
}
