// docs/adr/0023-files-are-the-authority-and-both-databases-are-derived.md
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { z } from 'zod';
import { EditionsFileSchema, UnitFileSchema, WorkSchema, type WorkFolder } from './types';

export const worksRoot = 'data/works';

export function readModel(root: string): { folders: WorkFolder[]; problems: string[] } {
  const dir = join(root, worksRoot);
  if (!existsSync(dir)) return { folders: [], problems: [] };
  const problems: string[] = [];
  const read = <S extends z.ZodType>(path: string, schema: S) => {
    const json: unknown = JSON.parse(readFileSync(path, 'utf8'));
    const result = schema.safeParse(json);
    if (!result.success) problems.push(`${relative(root, path)}: ${z.prettifyError(result.error)}`);
    return json as z.input<S>;
  };
  const folders = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const base = join(dir, entry.name);
      const { editions, witnesses } = read(join(base, 'editions.json'), EditionsFileSchema);
      const unitsDir = join(base, 'units');
      const units = existsSync(unitsDir)
        ? readdirSync(unitsDir)
            .filter((name) => name.endsWith('.json'))
            .sort()
            .map((name) => ({
              spans: [],
              reports: [],
              statements: [],
              mentions: [],
              identifications: [],
              assertions: [],
              ...read(join(unitsDir, name), UnitFileSchema),
            }))
        : [];
      return { work: read(join(base, 'work.json'), WorkSchema), editions, witnesses, units };
    });
  return { folders, problems };
}

export function loadModel(root: string): WorkFolder[] {
  const { folders, problems } = readModel(root);
  if (problems.length) throw new Error(`${problems.length} model files do not match their schema (src/lib/model/types.ts):\n${problems.join('\n')}`);
  return folders;
}
