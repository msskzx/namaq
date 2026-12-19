import type { DatabaseSync } from 'node:sqlite';
import type { Link, LinkIndex } from '@shared/links';

const natural = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });

// see docs/data-pipelines.md
export function appLinks(db: DatabaseSync): LinkIndex {
  const byEnd = new Map<string, Map<string, { t: string; to: string; src: Set<string>; at: Set<string> }>>();
  for (const { end_id: end, t, to_id: to, src, at } of db.prepare('SELECT end_id, t, to_id, src, at FROM link_end').all() as { end_id: string; t: string; to_id: string; src: string; at: string }[]) {
    const links = byEnd.get(end) ?? byEnd.set(end, new Map()).get(end)!;
    const link = links.get(`${t} ${to}`) ?? links.set(`${t} ${to}`, { t, to, src: new Set(), at: new Set() }).get(`${t} ${to}`)!;
    link.src.add(src);
    link.at.add(at);
  }
  const links: Record<string, Link[]> = {};
  for (const end of [...byEnd.keys()].sort(natural)) {
    links[end] = [...byEnd.get(end)!.values()]
      .map(link => ({ t: link.t, to: link.to, src: [...link.src].sort(), at: [...link.at].sort() }))
      .sort((a, b) => a.t.localeCompare(b.t) || natural(a.to, b.to));
  }
  return links;
}

export const linksFile = (links: LinkIndex) =>
  `{\n${Object.entries(links)
    .map(([id, each]) => `${JSON.stringify(id)}: ${JSON.stringify(each)}`)
    .join(',\n')}\n}\n`;
