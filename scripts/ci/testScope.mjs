import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const manualGraphRoots = ['scripts/graph', 'scripts/app', 'src/lib/knowledge'];
export const manualGraphGlobs = manualGraphRoots.map(dir => dir + '/**');

export const APP_ROOTS = ['shared', 'scripts', 'mobile', 'e2e', 'data', 'party'];
const APP_TYPECHECK = ['shared/**/*.ts', 'shared/**/*.tsx', 'scripts/**/*.ts', 'scripts/**/*.mts', 'e2e/**/*.ts', 'data/**/*.ts'];
const WEBSITE_ONLY_FILES = ['next.config.ts'];
const WEBSITE_PACKAGES = /^(next|next\/.*|@prisma\/.*|neo4j-driver|@neo4j-nvl\/.*|react-dom|@testing-library\/(react|dom|user-event|jest-dom))$/;
const CODE = /\.(m?ts|tsx|mjs|js)$/;
const TEST = /\.test\.tsx?$/;
const LIVE_TEST = /\.live\.test\.ts$/;
const RESOLVE_AS = ['', '.ts', '.tsx', '.mts', '.mjs', '.js', '.json', '/index.ts', '/index.tsx'];

function walk(root, dir) {
  if (!existsSync(join(root, dir))) return [];
  return readdirSync(join(root, dir)).flatMap(name => {
    if (name === 'node_modules' || name === 'dist' || name.startsWith('dist-') || name.startsWith('.') || name === 'generated') return [];
    const path = `${dir}/${name}`;
    if (manualGraphRoots.includes(path)) return [];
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

function resolveLocal(root, from, specifier, platform) {
  const base = aliasBase(from, specifier);
  if (base === null || base.endsWith('.json')) return base;
  const extensions = platform ? ['.' + platform + '.ts', '.' + platform + '.tsx', ...RESOLVE_AS] : RESOLVE_AS;
  return extensions.map(ending => base + ending).find(path => existsSync(join(root, path)) && statSync(join(root, path)).isFile()) ?? null;
}

const DYNAMIC = new Set(['require', 'mock']);

function typeOnly(node) {
  if (ts.isImportDeclaration(node)) {
    const clause = node.importClause;
    if (!clause) return false;
    if (clause.isTypeOnly) return true;
    const named = clause.namedBindings;
    return !clause.name && named !== undefined && ts.isNamedImports(named) && named.elements.length > 0 && named.elements.every(element => element.isTypeOnly);
  }
  if (node.isTypeOnly) return true;
  const named = node.exportClause;
  return named !== undefined && ts.isNamedExports(named) && named.elements.length > 0 && named.elements.every(element => element.isTypeOnly);
}

function specifiersOf(file, text) {
  const found = [];
  const visit = node => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      found.push({ specifier: node.moduleSpecifier.text, value: !typeOnly(node) });
    } else if (ts.isCallExpression(node) && node.arguments.length > 0 && ts.isStringLiteralLike(node.arguments[0])) {
      const callee = node.expression;
      const name = callee.kind === ts.SyntaxKind.ImportKeyword ? 'import' : ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : '';
      if (name === 'import' || DYNAMIC.has(name)) found.push({ specifier: node.arguments[0].text, value: true });
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  return found;
}

function readImports(root, file, platform) {
  const found = specifiersOf(file, readFileSync(join(root, file), 'utf8'));
  const local = list => list.map(({ specifier }) => resolveLocal(root, file, specifier, platform)).filter(path => path !== null);
  const values = found.filter(({ value }) => value);
  return {
    files: local(found),
    valueFiles: local(values),
    websitePackage: values.some(({ specifier }) => WEBSITE_PACKAGES.test(specifier) || aliasBase(file, specifier)?.startsWith('src/generated/')),
  };
}

export function appImports(root) {
  const files = walk(root, 'mobile/src');
  return new Set(['native', 'web'].flatMap(platform => [...importsFrom(root, files, platform)]));
}

export function importsFrom(root, starts, platform) {
  const reached = new Set();
  const stack = starts.filter(file => !TEST.test(file));
  while (stack.length) {
    const file = stack.pop();
    if (reached.has(file)) continue;
    reached.add(file);
    if (!file.endsWith('.json')) stack.push(...readImports(root, file, platform).valueFiles.filter(next => !TEST.test(next)));
  }
  return reached;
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
  const appSrcTests = allTests.filter(test => test.startsWith('src/') && !websiteTests.includes(test)).sort();
  const dependents = new Map();
  const visited = new Set();
  const visit = file => {
    if (visited.has(file)) return;
    visited.add(file);
    for (const child of importsOf(file).valueFiles) {
      if (!dependents.has(child)) dependents.set(child, new Set());
      dependents.get(child).add(file);
      visit(child);
    }
  };
  allTests.forEach(visit);
  const contentModules = [
    'shared/peopleDirectory.ts', 'shared/history.ts', 'shared/quran/quranData.ts',
    'shared/quiz/sira.ts', 'shared/quiz/poolReader.ts', 'shared/lexicon/directory.ts',
    'shared/hadith/directory.ts', 'shared/hadith/sceneReadings.ts', 'mobile/src/lib/bookDirectory.ts',
  ];
  const phone = new Set(contentModules);
  for (const file of phone) for (const parent of dependents.get(file) ?? []) phone.add(parent);
  const phoneTests = allTests.filter(test => phone.has(test));
  return { neededSrc, websiteTests, appSrcTests, phoneTests };
}

function writeTypecheckConfig(root, files) {
  const dir = join(root, '.cache');
  mkdirSync(dir, { recursive: true });
  const path = join(dir, 'tsconfig.app.json');
  const config = {
    extends: '../tsconfig.json',
    compilerOptions: { tsBuildInfoFile: './tsconfig.app.tsbuildinfo' },
    include: [...APP_TYPECHECK.map(glob => `../${glob}`), ...files.map(file => `../${file}`)],
  };
  writeFileSync(path, JSON.stringify(config, null, 2));
  return path;
}

const main = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (main) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
  const { neededSrc, websiteTests, appSrcTests } = appScope(root);
  const srcToCheck = [...neededSrc.filter(file => CODE.test(file)), ...appSrcTests];
  const what = process.argv[2];
  const run = (command, args) => {
    const { status, error } = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
    if (error) throw error;
    process.exit(status ?? 1);
  };
  if (what === 'lint') run('npx', ['next', 'lint', '--dir', 'shared', '--dir', 'scripts', ...srcToCheck.filter(file => !manualGraphRoots.some(root => file.startsWith(root + '/'))).flatMap(file => ['--file', file])]);
  else if (what === 'typecheck') run('npx', ['tsc', '--noEmit', '-p', writeTypecheckConfig(root, srcToCheck)]);
  else if (what === 'website-tests') console.log(websiteTests.join('\n'));
  else console.log(`src files the app and data pipeline need: ${neededSrc.length}\nsrc test files kept for the app: ${appSrcTests.length}\nwebsite-only test files: ${websiteTests.length}`);
}
