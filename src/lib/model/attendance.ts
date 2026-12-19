import type { WorkFolder } from './types';

// see docs/data-pipelines.md
export function modelAttendance(folders: readonly WorkFolder[]): Map<string, Set<string>> {
  const attended = new Map<string, Set<string>>();
  for (const { units } of folders)
    for (const unit of units) {
      const identified = new Map(unit.identifications.filter(identification => identification.status !== 'REJECTED').map(identification => [identification.mention, identification]));
      for (const assertion of unit.assertions) {
        if (assertion.predicate !== 'PARTICIPATED_IN' || assertion.status === 'REJECTED' || assertion.status === 'DISPUTED') continue;
        const agent = identified.get(assertion.subject)?.agent;
        const event = 'object' in assertion.value ? identified.get(assertion.value.object)?.event : undefined;
        if (agent && event) (attended.get(event) ?? attended.set(event, new Set()).get(event)!).add(agent);
      }
    }
  return attended;
}
