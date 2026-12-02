// see docs/plans/guard-proposals.md
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const ENTRY = 'mobile/src/components/HadithScene.tsx';
const NAMES = ['DrawnReport', 'scenePictures'];
const ALLOWED: Record<string, string> = {};

function walk(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap(name => {
    const path = `${dir}/${name}`;
    if (statSync(join(ROOT, path)).isDirectory()) return name === 'node_modules' || name.startsWith('.') ? [] : walk(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const entryClause = new RegExp(`^\\{\\s*(${NAMES.join('|')})(\\s*,\\s*(${NAMES.join('|')}))*\\s*,?\\s*\\}$`);

export const buildsOwnScene = (source: string) =>
  /\b(SceneKey|sceneBlocks)\b/.test(source)
  || [...source.matchAll(/\b(?:import|export)\s+([^;'"]*?)\s*from\s*['"][^'"]*\bHadithScene['"]/g)].some(match => !entryClause.test(match[1].trim()))
  || /require\(\s*['"][^'"]*\bHadithScene['"]\s*\)/.test(source)
  || /import\(\s*['"][^'"]*\bHadithScene['"]/.test(source)
  || /from\s*['"][^'"]*\/Bubble['"]/.test(source)
  || /\bisnad(=\{|:)\s*(undefined|null|''|"")(?!\w)/.test(source);

export const exportsOf = (source: string) =>
  [...source.matchAll(/\bexport\s+(default\b|(?:async\s+)?(?:function|const|let|class)\s+(\w+)|\{([^}]*)\})/g)]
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
      '<DrawnReport isnad={undefined} lines={lines} palette={palette} />',
      "scenePictures({ isnad: '', lines, palette, head })",
    ]) expect(buildsOwnScene(source), source).toBe(true);
    for (const source of [
      "import { DrawnReport, scenePictures } from '@/components/HadithScene';",
      "import {\n  DrawnReport,\n} from './HadithScene';",
      "import { View } from 'react-native';\nimport { scenePictures } from './HadithScene';",
      'function HadithScenePost() {}',
      "case 'hadith-scene': return null;",
      'paged: () => scenePictures({ head, isnad, lines, palette, foot })',
      '<DrawnReport isnad={printedIsnad(report)} lines={lines} palette={palette} />',
    ]) expect(buildsOwnScene(source), source).toBe(false);
  });

  it('reads every kind of export', () => {
    expect(exportsOf('export default function A() {}\nexport const b = 1;\nexport { c as d, e };')).toEqual(['default', 'b', 'd', 'e']);
  });
});
