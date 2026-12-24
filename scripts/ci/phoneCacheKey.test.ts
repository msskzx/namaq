import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { expect, it } from 'vitest';

it('reuses the phone database for a screen change and invalidates it for build inputs', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'phone-cache-'));
  const git = (...args: string[]) => execFileSync('git', args, { cwd });
  const key = () => execFileSync(process.execPath, [resolve('scripts/ci/phoneCacheKey.mjs')], { cwd, encoding: 'utf8' });
  function change(file: string) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), 'changed');
    git('add', file);
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', '-c', 'commit.gpgsign=false', 'commit', '-qm', file);
    return key();
  }
  try {
    git('init', '-q');
    const original = change('data/graph.lock.json');
    expect(change('mobile/src/screens/home.tsx')).toBe(original);
    for (const file of ['data/inputs.lock.json', 'scripts/app/buildPhone.ts', 'mobile/src/lib/graph/db.ts', 'package-lock.json']) {
      const before = key();
      expect(change(file)).not.toBe(before);
    }
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
