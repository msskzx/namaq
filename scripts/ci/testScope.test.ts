import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { appScope } from './testScope.mjs';

const roots: string[] = [];

function repo(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'test-scope-'));
  roots.push(root);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, dirname(path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('appScope', () => {
  it('keeps a website-folder test whose code a data script runs, and drops a page test', () => {
    const root = repo({
      'scripts/build.ts': "import { check } from '../src/lib/model/check';\n",
      'src/lib/model/check.ts': "import type { Row } from '@/generated/prisma';\nexport const check = 1;\n",
      'src/lib/model/check.test.ts': "import { check } from './check';\n",
      'src/components/Page.tsx': "import Link from 'next/link';\nexport const Page = Link;\n",
      'src/components/Page.test.tsx': "import { Page } from './Page';\n",
    });
    expect(appScope(root)).toMatchObject({
      neededSrc: ['src/lib/model/check.ts'],
      websiteTests: ['src/components/Page.test.tsx'],
      appSrcTests: ['src/lib/model/check.test.ts'],
    });
  });

  it('treats code that reaches a database client as website code, even when a script imports it', () => {
    const root = repo({
      'scripts/sync.ts': "import { db } from '../src/lib/db';\n",
      'src/lib/db.ts': "import { PrismaClient } from '@prisma/client';\nexport const db = new PrismaClient();\n",
      'src/lib/db.test.ts': "import { db } from './db';\n",
      'scripts/sync.test.ts': "import './sync';\n",
    });
    expect(appScope(root).websiteTests).toEqual(['scripts/sync.test.ts', 'src/lib/db.test.ts']);
  });

  it('keeps a test in the website folder that only checks shared code or the app', () => {
    const root = repo({
      'shared/quran/juz.ts': "export const juz = 30;\nexport const notAnImport = 'next';\n",
      'src/lib/quran/juz.test.ts': "import { juz } from '@shared/quran/juz';\n",
      'mobile/src/lib/theme.ts': 'export const theme = 1;\n',
      'mobile/src/lib/theme.test.ts': "import { theme } from '@/lib/theme';\n",
    });
    expect(appScope(root).websiteTests).toEqual([]);
  });

  it('reads imports as code, so type-only names, comments and import-like text in strings decide nothing', () => {
    const root = repo({
      'scripts/build.ts': [
        "import { type PrismaClient } from '@prisma/client';",
        'import {',
        "  rows, // don't drop this edge",
        "} from '../src/lib/rows';",
        "export const sample = `",
        "import Link from 'next/link';",
        '`;',
        '',
      ].join('\n'),
      'src/lib/rows.ts': 'export const rows = 1;\n',
      'src/lib/rows.test.ts': "import { rows } from './rows';\n",
    });
    expect(appScope(root)).toMatchObject({ neededSrc: ['src/lib/rows.ts'], websiteTests: [] });
  });

  it('keeps the data pipeline tests of this repository in the app scope', () => {
    const { websiteTests } = appScope(join(__dirname, '../..'));
    for (const pipelineTest of ['data/catalog/catalogRules.test.ts', 'src/lib/model/check.test.ts', 'src/lib/catalog/validateCatalog.test.ts']) {
      expect(websiteTests).not.toContain(pipelineTest);
    }
    expect(websiteTests).toContain('next.config.test.ts');
  });
});

it('keeps the glossary in the app scope while isolating manual research', () => {
  const root = repo({
    'scripts/glossary/check.ts': "import '../../src/lib/glossary/registry';",
    'src/lib/glossary/registry.ts': 'export const rule = true;',
    'src/lib/glossary/registry.test.ts': "import './registry';",
    'scripts/graph/build.ts': "import '../../src/lib/knowledge/database';",
    'src/lib/knowledge/database.ts': 'export const manual = true;',
    'src/lib/knowledge/database.test.ts': "import './database';",
    'scripts/graph/build.test.ts': "import './build';",
  });
  expect(appScope(root)).toMatchObject({
    neededSrc: ['src/lib/glossary/registry.ts'],
    appSrcTests: ['src/lib/glossary/registry.test.ts'],
  });
});
