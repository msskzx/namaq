import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { homePage } from '../src/homePage';

it('publishes every picture and font the front page asks for', () => {
  const files = [...homePage().matchAll(/(?:src="|url\(|href="|content="https:\/\/namaq\.msskzx\.workers\.dev)\/([\w-]+\.\w+)/g)].map(([, file]) => file);
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) expect(existsSync(fileURLToPath(new URL(`../site/${file}`, import.meta.url))), file).toBe(true);
});
