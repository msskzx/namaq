import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { aboutPage } from '../src/aboutPage';
import { homePage } from '../src/homePage';
import { privacyPage } from '../src/privacyPage';

it('publishes every picture and font the site asks for', () => {
  const files = [...[homePage(), aboutPage(), privacyPage()].join('').matchAll(/(?:src="|url\(|href="|content="https:\/\/namaq\.msskzx\.workers\.dev)\/([\w-]+\.\w+)/g)].map(([, file]) => file);
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) expect(existsSync(fileURLToPath(new URL(`../site/${file}`, import.meta.url))), file).toBe(true);
});
