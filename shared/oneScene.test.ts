// see docs/plans/guard-proposals.md
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const ENTRY = 'mobile/src/components/HadithScene.tsx';
const NAMES = ['DrawnReport', 'ReportChips', 'scenePictures'];
const ALLOWED: Record<string, string> = {};
const CHIPS_ELSEWHERE: Record<string, string> = {
  'mobile/src/components/stories/StoryParts.tsx': 'the story page names the speakers above the card, tinted with the bubble colours, so its ReportScene leaves the chips out',
  'mobile/src/screens/hadithUnit.tsx': 'the hadith page draws ReportChips above the card, as the story page does (owner, 2026-12-05), so the card holds only the hadith',
};

function walk(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap(name => {
    const path = `${dir}/${name}`;
    if (statSync(join(ROOT, path)).isDirectory()) return name === 'node_modules' || name.startsWith('.') ? [] : walk(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const entryClause = new RegExp(`^(type\\s+)?\\{\\s*(type\\s+)?(${NAMES.join('|')})(\\s*,\\s*(type\\s+)?(${NAMES.join('|')}))*\\s*,?\\s*\\}$`);

export const buildsOwnScene = (source: string) =>
  /\b(SceneKey|sceneBlocks)\b/.test(source)
  || [...source.matchAll(/\b(?:import|export)\s+([^;'"]*?)\s*from\s*['"][^'"]*\bHadithScene(\.tsx?)?['"]/g)].some(match => !entryClause.test(match[1].trim()))
  || /\b(require|import)\(\s*['"][^'"]*\b(HadithScene|Bubble)(\.tsx?)?['"]/.test(source)
  || /from\s*['"][^'"]*\/Bubble(\.tsx?)?['"]/.test(source);

export const dropsChips = (source: string) => /<DrawnReport\b(?:[^<>]|=>)*?\bchips\s*=/.test(source);

export const exportsOf = (source: string) =>
  [...source.matchAll(/\bexport\s+(default\b|(?:async\s+)?(?:function\*?|const|let|class|type|interface|enum)\s+(\w+)|\{([^}]*)\})/g)]
    .flatMap(match => (match[1] === 'default' ? ['default'] : match[2] ? [match[2]] : match[3].split(',').map(name => name.trim().split(/\s+as\s+/).pop()!).filter(Boolean)));

describe('a hadith drawn as bubbles comes only from HadithScene', () => {
  it('the entry gives out only the drawn report and its share pictures', () => {
    expect(exportsOf(readFileSync(join(ROOT, ENTRY), 'utf8')).sort()).toEqual([...NAMES].sort());
  });

  it('no other file builds the chips, isnad and bubbles itself', () => {
    const files = walk('mobile/src');
    expect(files).toContain(ENTRY);
    expect(files.filter(path => path !== ENTRY && !(path in ALLOWED) && buildsOwnScene(readFileSync(join(ROOT, path), 'utf8')))).toEqual([]);
  });

  it('keeps no exception that no longer builds one', () => {
    for (const path of Object.keys(ALLOWED)) expect(buildsOwnScene(readFileSync(join(ROOT, path), 'utf8')), path).toBe(true);
  });

  it('leaves the speaker chips out only where the page names the speakers itself', () => {
    const files = walk('mobile/src');
    expect(files.filter(path => !(path in CHIPS_ELSEWHERE) && dropsChips(readFileSync(join(ROOT, path), 'utf8')))).toEqual([]);
    for (const path of Object.keys(CHIPS_ELSEWHERE)) expect(dropsChips(readFileSync(join(ROOT, path), 'utf8')), path).toBe(true);
  });

  it('sees a drawn report that leaves the chips out', () => {
    expect(dropsChips('<DrawnReport report={report} chips={false} palette={palette} />')).toBe(true);
    expect(dropsChips('<DrawnReport\n  report={report}\n  chips={!slots}\n/>')).toBe(true);
    expect(dropsChips('<DrawnReport report={report} palette={palette} />')).toBe(false);
    expect(dropsChips('<DrawnReport report={report} palette={palette} />\n<Tabs chips={chips} />')).toBe(false);
  });

  it('sees every way of building one', () => {
    for (const source of [
      "import HadithScene from '@/components/HadithScene';",
      "import Scene from './HadithScene';",
      "import { DrawnReport, sceneBlocks as blocks } from '@/components/HadithScene';",
      "import * as Scene from '../HadithScene';",
      "export { DrawnReport as Drawn, SceneKey } from './HadithScene';",
      "const scene = require('./HadithScene').default;",
      "const scene = await import('./HadithScene');",
      "import Bubble from '@/ui/Bubble';",
      "import Scene from './HadithScene.tsx';",
      "const Bubble = require('@/ui/Bubble').default;",
      "const Bubble = await import('@/ui/Bubble');",
    ]) expect(buildsOwnScene(source), source).toBe(true);
    for (const source of [
      "import { DrawnReport, scenePictures } from '@/components/HadithScene';",
      "import {\n  DrawnReport,\n} from './HadithScene';",
      "import { View } from 'react-native';\nimport { scenePictures } from './HadithScene';",
      "import type { DrawnReport } from './HadithScene';",
      'paged: () => scenePictures({ report, palette, head, foot })',
      'function HadithScenePost() {}',
      "case 'hadith-scene': return null;",
    ]) expect(buildsOwnScene(source), source).toBe(false);
  });

  it('reads every kind of export', () => {
    expect(exportsOf('export default function A() {}\nexport const b = 1;\nexport { c as d, e };\nexport type F = 1;\nexport function* g() {}')).toEqual(['default', 'b', 'd', 'e', 'F', 'g']);
  });
});
