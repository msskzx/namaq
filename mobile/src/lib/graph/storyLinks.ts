import type { GraphDb } from './db';

export async function storyRoles(db: GraphDb) {
  const rows = await db.getAllAsync<{ person: string; story: string }>(`
    SELECT DISTINCT json_extract(r.source, '$[1]') AS person, json_extract(s.event, '$[1]') AS story
    FROM relation r JOIN story s ON s.event = r.target
    WHERE r.kind IN ('INVOLVED_IN', 'SPEAKS_IN') AND json_extract(r.source, '$[0]') = 'PERSON'
    ORDER BY s.ordinal`);
  const roles = new Map<string, Set<string>>();
  for (const { person, story } of rows) {
    if (!roles.has(person)) roles.set(person, new Set());
    roles.get(person)!.add(story);
  }
  return roles;
}
