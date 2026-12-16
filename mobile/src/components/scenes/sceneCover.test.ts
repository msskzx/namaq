import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(join(__dirname, path), 'utf8');

describe('a scene card shows the scene itself', () => {
  it('the sea card thumb and cover both draw the scene shader, with no drawn copy', () => {
    expect(read('SeaCover.tsx')).toContain('<SeaArt');
    expect(read('../DarkSea.tsx')).toContain('<SeaCover thumb');
    expect(existsSync(join(__dirname, 'SeaThumb.tsx'))).toBe(false);
  });

  it('the Rahman card crops the scene cover page, not a second drawing of its blocks', () => {
    const card = read('../RahmanScene.tsx').split('export function RahmanCard')[1];
    expect(card).toContain('<RahmanCover width={width} />');
    expect(card).not.toContain('SECTIONS()[0].blocks.map');
  });
});
