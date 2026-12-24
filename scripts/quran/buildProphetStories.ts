import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mushafPages } from './buildMushaf';
import { pageAyat } from '../../shared/quran/branches';
import { type Outputs, writeBuild } from '../build/manifest';
import { pinnedJson } from '../inputs/pinned';
import { joinParts, readPages, tellAll, type StoryFile } from './prophetStories';
import type { TurathPage } from './itqanBalagha';

// see docs/plans/prophet-stories.md
const STORIES = 'data/quran/prophetStories';
const ROOT = join(__dirname, '../..');
const BUKHARI_VOLUME = 4;

export function prophetStoriesOutputs(): Outputs {
  const pages = (id: number) => readPages(pinnedJson<{ pages: TurathPage[] }>(`turath-${id}`).pages);
  const bukhari = pages(1681);
  const mushaf = new Map(pageAyat(mushafPages()).map(({ key, words }) => [key, words]));
  const files = Object.fromEntries(readdirSync(join(ROOT, STORIES)).sort().map(name =>
    [name.replace(/\.json$/, ''), JSON.parse(readFileSync(join(ROOT, STORIES, name), 'utf8')) as StoryFile]));
  const data = tellAll(joinParts(files), { bidaya: pages(4445), bukhari: page => bukhari(BUKHARI_VOLUME, page), ayah: key => mushaf.get(key) });
  for (const [slug, story] of Object.entries(data)) console.log(`${slug}: ${story.scenes.length} scenes, ${story.places.length} places`);
  return {
    'shared/data/quran/prophetStories.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`,
    'shared/data/quran/prophetStories.d.ts': `// Generated next to this file by \`npm run graph:build -- --artifact=quran:prophet-stories\`.\nimport type { ToldData } from '../../quran/prophets/told';\ndeclare const data: ToldData;\nexport default data;\n`,
  };
}

if (process.argv[1]?.endsWith('buildProphetStories.ts')) writeBuild('quran:prophet-stories', [STORIES], prophetStoriesOutputs);
