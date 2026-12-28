// Walks the app as featureCrawl.spec.ts does and prints what breaks the rules; DAYS=n walks the home feed on n days.
// See docs/feature-map.md, "Rules".
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './phone/steps.mjs';
import { CRAWLED, DAY, broken, crawlScreen, itemNames, sceneTitles } from './featureCrawl.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = 20_999;
const server = spawn('node', [path.join(repo, 'e2e/serve.mjs'), path.join(repo, 'mobile/dist-phone'), String(port)], { stdio: 'inherit' });
await new Promise(done => setTimeout(done, 800));
const { browser, page } = await launch(`http://127.0.0.1:${port}`);
const only = process.argv.slice(2);
const days = Array.from({ length: Number(process.env.DAYS ?? 1) }, (_, i) => new Date(Date.parse(DAY) + i * 86_400_000).toISOString());
const names = itemNames(repo);
const titles = sceneTitles(repo);
const all = [];
for (const screen of only.length ? CRAWLED.filter(each => only.includes(each.name)) : CRAWLED) {
  for (const day of screen.name === 'الرئيسية' ? days : [DAY]) {
    const findings = await crawlScreen(page, screen, { names, titles, day });
    all.push(...findings.map(finding => ({ screen: screen.name, day, ...finding })));
    for (const [rule, list] of Object.entries(broken(screen.name, findings))) for (const line of list) console.log(`${rule.split(' ').slice(0, 3).join(' ')} | ${line}`);
  }
}
if (process.env.CRAWL_OUT) fs.writeFileSync(process.env.CRAWL_OUT, JSON.stringify(all, null, 1));
await browser.close();
server.kill();
