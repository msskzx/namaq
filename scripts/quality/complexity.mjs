import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

export const STANDARD = {
  cyclomatic: { rule: 'complexity', over: 20, read: /has a complexity of (\d+)/ },
  cognitive: { rule: 'sonarjs/cognitive-complexity', over: 15, read: /Cognitive Complexity from (\d+)/ },
};
const WORST_SHOWN = 10;

const linter = root => {
  const fromApp = createRequire(join(root, 'mobile', 'package.json'));
  const { ESLint } = fromApp('eslint');
  return new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: [
      { ignores: ['**/node_modules/**', '**/generated/**', '**/*.test.ts', '**/*.test.tsx', '**/*.d.ts'] },
      {
        files: ['**/*.{ts,tsx,mjs,js}'],
        languageOptions: { parser: fromApp('@typescript-eslint/parser'), parserOptions: { ecmaFeatures: { jsx: true } } },
        plugins: { sonarjs: fromApp('eslint-plugin-sonarjs') },
        linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: 'off' },
        rules: Object.fromEntries(Object.values(STANDARD).map(({ rule }) => [rule, ['warn', 0]])),
      },
    ],
  });
};

export async function measureComplexity(root, areas) {
  const results = await linter(root).lintFiles(Object.values(areas).map(dir => `${dir}/**/*.{ts,tsx,mjs,js}`));
  const found = Object.fromEntries(Object.keys(STANDARD).map(measure => [measure, []]));
  for (const result of results) {
    const file = relative(root, result.filePath);
    const area = Object.entries(areas).find(([, dir]) => file.startsWith(`${dir}/`))[0];
    for (const message of result.messages) {
      const [measure, { read } = {}] = Object.entries(STANDARD).find(([, { rule }]) => rule === message.ruleId) ?? [];
      if (!measure) continue;
      found[measure].push({ area, at: `${file}:${message.line}`, value: Number(message.message.match(read)[1]) });
    }
  }
  return found;
}

export function complexityTables(found, areas) {
  const byArea = Object.keys(areas).map(area => {
    const row = { area, functions: found.cyclomatic.filter(item => item.area === area).length };
    for (const [measure, { over }] of Object.entries(STANDARD)) {
      const values = found[measure].filter(item => item.area === area).map(item => item.value);
      row[`${measure} max`] = Math.max(0, ...values);
      row[`${measure} over ${over}`] = values.filter(value => value > over).length;
    }
    return row;
  });
  const worst = Object.fromEntries(Object.keys(STANDARD).map(measure => [measure,
    [...found[measure]].sort((a, b) => b.value - a.value).slice(0, WORST_SHOWN).map(({ at, value }) => ({ at, [measure]: value }))]));
  return { byArea, worst };
}
