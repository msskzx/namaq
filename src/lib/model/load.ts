// docs/adr/0023-files-are-the-authority-and-both-databases-are-derived.md
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { z } from 'zod';
import { EditionsFileSchema, UnitFileSchema, WorkSchema, type WorkFolder } from './types';

export const worksRoot = 'data/works';

const record = (value: unknown) => (value && typeof value === 'object' && 'id' in value ? String(value.id) : undefined);

function where(json: unknown, path: PropertyKey[]) {
  const parts: string[] = [];
  let value = json;
  for (const key of path) {
    value = (value as Record<PropertyKey, unknown> | undefined)?.[key];
    const id = typeof key === 'number' ? record(value) : undefined;
    if (typeof key === 'number') parts.push(id ? ` ${id}` : `[${key}]`);
    else parts.push(parts.length ? `.${String(key)}` : String(key));
  }
  return parts.join('') || 'the file';
}

function said(json: unknown, issue: z.core.$ZodIssue) {
  if (issue.code !== 'invalid_value' || issue.values.length <= 4) return issue.message;
  const value = issue.path.reduce<unknown>((at, key) => (at as Record<PropertyKey, unknown> | undefined)?.[key], json);
  return `${JSON.stringify(value)} is not one of the ${issue.values.length} values src/lib/model/types.ts allows`;
}

export class ModelShapeError extends Error {
  constructor(readonly problems: string[]) {
    super(`${problems.length} places in the model files do not match their schema (src/lib/model/types.ts):\n${problems.join('\n')}`);
  }
}

export function loadModel(root: string): WorkFolder[] {
  const dir = join(root, worksRoot);
  if (!existsSync(dir)) return [];
  const problems: string[] = [];
  const read = <S extends z.ZodType>(path: string, schema: S) => {
    const json: unknown = JSON.parse(readFileSync(path, 'utf8'));
    const result = schema.safeParse(json);
    if (!result.success) for (const issue of result.error.issues) problems.push(`${relative(root, path)}: ${where(json, issue.path)}: ${said(json, issue)}`);
    return result.data as z.output<S>;
  };
  const folders = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => {
      const base = join(dir, entry.name);
      const unitsDir = join(base, 'units');
      return {
        work: read(join(base, 'work.json'), WorkSchema),
        ...read(join(base, 'editions.json'), EditionsFileSchema),
        units: existsSync(unitsDir)
          ? readdirSync(unitsDir)
              .filter((name) => name.endsWith('.json'))
              .sort()
              .map((name) => read(join(unitsDir, name), UnitFileSchema))
          : [],
      };
    });
  if (problems.length) throw new ModelShapeError(problems);
  return folders;
}
