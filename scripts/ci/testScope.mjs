import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const APP_ROOTS = ['shared', 'scripts', 'mobile', 'e2e', 'data', 'party'];
const WEBSITE_ONLY_FILES = ['next.config.ts'];
const WEBSITE_PACKAGES = /^(next|next\/.*|@prisma\/.*|neo4j-driver|@neo4j-nvl\/.*|react-dom|@testing-library\/(react|dom|user-event|jest-dom))$/;
const CODE = /\.(m?ts|tsx|mjs|js)$/;
const TEST = /\.test\.tsx?$/;
const LIVE_TEST = /\.live\.test\.ts$/;
const RESOLVE_AS = ['', '.ts', '.tsx', '.mts', '.mjs', '.js', '.json', '/index.ts', '/index.tsx'];
const TYPE_ONLY = /^\s*(?:import|export)\s+type\b[^;'"=]*\bfrom\s*['"][^'"]+['"]/gm;
const SPECIFIER = /^\s*(?:import|export)\b[^;'"=]*?\bfrom\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]|\b(?:import|require|vi\.mock)\s*\(\s*['"]([^'"]+)['"]/gm;

function walk(root, dir) {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir)).flatMap(name => {
    if (name === 'node_modules' || name.startsWith('.') || name === 'generated') return [];
    const path = `${dir}/${name}`;
    if (statSync(join(root, path)).isDirectory()) return walk(root, path);
    return CODE.test(name) ? [path] : [];
  });
}

function aliasBase(from, specifier) {
  const inMobile = from.startsWith('mobile/');
  if (specifier.startsWith('@/')) return `${inMobile ? 'mobile/src' : 'src'}/${specifier.slice(2)}`;
  if (specifier.startsWith('@shared/')) return `shared/${specifier.slice(8)}`;
  if (specifier.startsWith('.')) return relative('.', join(dirname(from), specifier));
  return null;
}

function resolveLocal(root, from, specifier) {
  const base = aliasBase(from, specifier);
  if (base === null) return null;
  return RESOLVE_AS.map(ending => base + ending).find(path => existsSync(join(root, path)) && statSync(join(root, path)).isFile()) ?? null;
}

function readImports(root, file) {
  const text = readFileSync(join(root, file), 'utf8');
  const specifiersIn = code => [...code.matchAll(SPECIFIER)].map(match => match[1] ?? match[2] ?? match[3]);
  const local = specifiers => specifiers.map(specifier => resolveLocal(root, file, specifier)).filter(path => path !== null);
  const valueSpecifiers = specifiersIn(text.replace(TYPE_ONLY, ''));
  return {
    files: local(specifiersIn(text)),
    valueFiles: local(valueSpecifiers),
    websitePackage: valueSpecifiers.some(specifier => WEBSITE_PACKAGES.test(specifier) || aliasBase(file, specifier)?.startsWith('src/generated/')),
  };
}

export function appScope(root) {
  const imports = new Map();
  const importsOf = file => {
    if (!imports.has(file)) imports.set(file, file.endsWith('.json') ? { files: [], valueFiles: [], websitePackage: false } : readImports(root, file));
    return imports.get(file);
  };
  const verdicts = new Map();
  const websiteOnly = file => {
    if (!verdicts.has(file)) {
      verdicts.set(file, false);
      const { websitePackage, valueFiles } = importsOf(file);
      verdicts.set(file, WEBSITE_ONLY_FILES.includes(file) || websitePackage || valueFiles.some(websiteOnly));
    }
    return verdicts.get(file);
  };

  const reached = new Set();
  const stack = APP_ROOTS.flatMap(dir => walk(root, dir)).filter(file => !websiteOnly(file));
  while (stack.length) {
    const file = stack.pop();
    if (reached.has(file)) continue;
    reached.add(file);
    stack.push(...importsOf(file).files.filter(next => !websiteOnly(next)));
  }

  const neededSrc = [...reached].filter(file => file.startsWith('src/')).sort();
  const allTests = ['.', ...APP_ROOTS, 'src', 'neo4j'].flatMap(dir => dir === '.' ? readdirSync(root).filter(name => TEST.test(name)) : walk(root, dir))
    .filter(file => TEST.test(file) && !LIVE_TEST.test(file));
  const websiteTests = [...new Set(allTests)].filter(test => {
    if (websiteOnly(test)) return true;
    return importsOf(test).files.some(file => !file.startsWith('mobile/') && !file.startsWith('shared/') && !reached.has(file) && !TEST.test(file));
  }).sort();
  return { neededSrc, websiteTests };
}

const main = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (main) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const { neededSrc, websiteTests } = appScope(root);
  const what = process.argv[2];
  if (what === 'lint-args') console.log(neededSrc.filter(file => CODE.test(file)).map(file => `--file ${file}`).join(' '));
  else if (what === 'website-tests') console.log(websiteTests.join('\n'));
  else console.log(`src files the app and data pipeline need: ${neededSrc.length}\nwebsite-only test files: ${websiteTests.length}`);
}
