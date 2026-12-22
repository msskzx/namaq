import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { intactCopy, sha256 } from './pinned';

describe('a kept copy of a pinned input', () => {
  const dir = mkdtempSync(join(tmpdir(), 'inputs-'));
  afterEach(() => rmSync(join(dir, 'file'), { force: true }));
  const pinned = Buffer.from('the pinned bytes');

  it('is used only while its bytes still hash to the pin', () => {
    writeFileSync(join(dir, 'file'), pinned);
    expect(intactCopy(join(dir, 'file'), sha256(pinned))).toEqual(pinned);
  });

  it('is refused when a restored cache holds other or cut bytes under the pinned name', () => {
    writeFileSync(join(dir, 'file'), pinned.subarray(0, 5));
    expect(intactCopy(join(dir, 'file'), sha256(pinned))).toBeUndefined();
    expect(intactCopy(join(dir, 'missing'), sha256(pinned))).toBeUndefined();
  });
});
