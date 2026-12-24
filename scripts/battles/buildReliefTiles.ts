import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RELIEF_EXTENT } from '../../shared/battles/map';
import { BASE_PER_DEGREE, DEEPEST, detailTiles, TILE_PIXELS } from '../../shared/battles/reliefTiles';

const root = join(__dirname, '../..');
const maps = join(root, 'mobile/assets/maps');
const cache = process.argv[2] ?? join(root, '.cache/terrain-tiles');
const tiles = Array.from({ length: DEEPEST }, (_, i) => detailTiles(i + 1)).flat();

rmSync(join(maps, 'tiles'), { recursive: true, force: true });
execFileSync('python3', ['-I', join(__dirname, 'relief_tiles.py'), cache, maps, String(TILE_PIXELS)], { input: JSON.stringify({ extent: RELIEF_EXTENT, perDegree: BASE_PER_DEGREE, tiles }), stdio: ['pipe', 'inherit', 'inherit'] });

const themes = readdirSync(join(maps, 'tiles')).sort();
const lines = tiles.map(tile => `  '${tile.key}': { ${themes.map(theme => `${theme}: require('../../../assets/maps/tiles/${theme}/${tile.key}.webp')`).join(', ')} },`);
writeFileSync(join(root, 'mobile/src/components/battles/reliefTileFiles.ts'),
  `export const RELIEF_TILE_FILES: Record<string, Record<'${themes.join("' | '")}', number>> = {\n${lines.join('\n')}\n};\n`);
console.log(`${tiles.length} tiles in ${themes.join(', ')}`);
