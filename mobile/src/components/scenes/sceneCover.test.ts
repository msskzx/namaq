import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(join(__dirname, path), 'utf8');

describe('a scene card', () => {
  it('the sea card shows a still of the scene, and grows into the scene from that same picture', () => {
    expect(read('SeaCover.tsx')).toContain('source={SEA_COVER}');
    expect(read('../DarkSea.tsx')).toContain('picture={{ image: SEA_COVER');
    expect(existsSync(join(__dirname, 'SeaThumb.tsx'))).toBe(false);
  });

  it('the Rahman card shows the whole scene cover page, not a second drawing of its blocks', () => {
    const card = read('../RahmanScene.tsx').split('export function RahmanCard')[1];
    expect(card).toContain('<RahmanCover width={width} height={box} />');
    expect(card).not.toContain('SECTIONS()[0].blocks.map');
  });
});
