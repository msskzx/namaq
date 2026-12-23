import { mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export async function publishPhone(root: string, buildAndCheck: (dir: string) => Promise<void>) {
  mkdirSync(root, { recursive: true });
  const dir = mkdtempSync(join(root, 'build-'));
  try {
    await buildAndCheck(dir);
    renameSync(join(dir, 'content.sqlite'), join(root, 'namaq.db'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
