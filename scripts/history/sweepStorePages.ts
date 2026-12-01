import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SourceManifest } from '../../src/lib/history/sourceStore';
import { sourcesRoot } from '../../src/lib/history/sourceStore';
import { pinnedJson } from '../inputs/pinned';
import { SIGNS } from '../quran/signs';

// see docs/data-pipelines.md

interface TurathPage { text: string; vol?: string; page?: number }
interface Book { input: string; volume: (stored: number) => string; footnotes: boolean; wholeVolumes: boolean }

const SIYAR_SIRA = ['', 'سيرة 1', 'سيرة 2', 'راشدون'];
const BOOKS: Record<string, Book> = {
  'siyar-alam-al-nubala-risalah': { input: 'turath-10906', volume: n => SIYAR_SIRA[n] ?? String(n - 3), footnotes: true, wholeVolumes: true },
  'fath-al-bari': { input: 'turath-1673', volume: String, footnotes: false, wholeVolumes: false },
  'kawkab-wahhaj': { input: 'turath-18268', volume: String, footnotes: true, wholeVolumes: false },
  'zad-al-maad-risalah': { input: 'turath-21713', volume: String, footnotes: true, wholeVolumes: false },
};
const NOT_SWEPT: Record<string, string> = {
  'sunan-al-tirmidhi-shakir': 'its pages are cut at the print marks inside the export pages, so an export page is not a printed page',
  'sahih-al-bukhari': 'it stores no pages',
};

const RULE = /\n_{5,}\n/;
const words = (text: string) => text.replace(/<[^>]+>/g, ' ').replace(/./gu, sign => SIGNS[sign] ? ` ${SIGNS[sign]} ` : sign)
  .replace(/[ً-ْٰـ]/g, '')
  .replace(/[^ء-ي]+/g, ' ')
  .split(' ')
  .filter(Boolean);

function hunks(mine: string[], theirs: string[]) {
  const width = theirs.length + 1;
  const table = new Uint16Array((mine.length + 1) * width);
  for (let i = mine.length - 1; i >= 0; i--)
    for (let j = theirs.length - 1; j >= 0; j--)
      table[i * width + j] = mine[i] === theirs[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
  const found: { mine: string[]; theirs: string[] }[] = [];
  let i = 0, j = 0, open: { mine: string[]; theirs: string[] } | null = null;
  while (i < mine.length || j < theirs.length) {
    if (i < mine.length && j < theirs.length && mine[i] === theirs[j]) { open = null; i++; j++; continue; }
    if (!open) found.push(open = { mine: [], theirs: [] });
    if (j < theirs.length && (i === mine.length || table[i * width + j + 1] >= table[(i + 1) * width + j])) open.theirs.push(theirs[j++]);
    else open.mine.push(mine[i++]);
  }
  return found.filter(hunk => hunk.mine.join('') !== hunk.theirs.join(''));
}

interface Finding { page: string; lacks: string[]; adds: string[]; differs: string[] }

function sweep(slug: string, book: Book) {
  const byPage = new Map<string, string[]>();
  for (const page of pinnedJson<{ pages: TurathPage[] }>(book.input).pages) {
    const key = `${page.vol}/${page.page}`;
    byPage.set(key, [...(byPage.get(key) ?? []), page.text]);
  }
  const findings: Finding[] = [];
  const absent: string[] = [];
  const unstored: string[] = [];
  const manifest = JSON.parse(readFileSync(join(sourcesRoot, slug, 'source.json'), 'utf8')) as SourceManifest;
  let pages = 0;
  for (const dir of readdirSync(join(sourcesRoot, slug)).filter(name => /^v\d+$/.test(name))) {
    const volume = Number(dir.slice(1));
    if (book.wholeVolumes) {
      const stored = readdirSync(join(sourcesRoot, slug, dir)).filter(name => /^\d+\.md$/.test(name)).map(name => Number(name.slice(0, -3)));
      const declared = manifest.volumes.find(entry => entry.number === volume);
      const first = declared?.firstPrintedPage ?? Math.min(...stored);
      const last = declared?.lastPrintedPage ?? Math.max(...stored);
      for (let printed = first; printed <= last; printed++)
        if (!stored.includes(printed) && !declared?.skippedPrintedPages?.includes(printed) && byPage.has(`${book.volume(volume)}/${printed}`))
          unstored.push(`${slug}/${dir}/${printed}`);
    }
    for (const file of readdirSync(join(sourcesRoot, slug, dir)).filter(name => /^\d+\.md$/.test(name))) {
      pages++;
      const printed = Number(file.slice(0, -3));
      const page = `${slug}/${dir}/${printed}`;
      const notesFile = join(sourcesRoot, slug, dir, `${printed}.notes.md`);
      const stored = readFileSync(join(sourcesRoot, slug, dir, file), 'utf8') + (existsSync(notesFile) ? `\n${readFileSync(notesFile, 'utf8')}` : '');
      const exported = byPage.get(`${book.volume(volume)}/${printed}`);
      if (!exported) { absent.push(page); continue; }
      const whole = exported.join('\n');
      const found = hunks(words(stored), words(book.footnotes ? whole : whole.split(RULE)[0]));
      if (!found.length) continue;
      const text = (run: string[]) => run.join(' ');
      findings.push({
        page,
        lacks: found.filter(hunk => !hunk.mine.length).map(hunk => text(hunk.theirs)),
        adds: found.filter(hunk => !hunk.theirs.length).map(hunk => text(hunk.mine)),
        differs: found.filter(hunk => hunk.mine.length && hunk.theirs.length).map(hunk => `${text(hunk.mine)} | ${text(hunk.theirs)}`),
      });
    }
  }
  return { pages, absent, unstored, findings };
}

const report: { book: string; input: string; pages: number; absent: string[]; unstored: string[]; findings: Finding[] }[] = [];
for (const [slug, book] of Object.entries(BOOKS)) {
  const { pages, absent, unstored, findings } = sweep(slug, book);
  report.push({ book: slug, input: book.input, pages, absent, unstored, findings });
  const count = (side: 'lacks' | 'adds' | 'differs') => findings.filter(finding => finding[side].length).length;
  console.log(`${slug}: ${pages} pages; ${count('lacks')} lack text the export has, ${count('adds')} add text, ${count('differs')} differ in a run of words, ${absent.length} not in the export${book.wholeVolumes ? `, ${unstored.length} export pages inside a volume not stored` : ''}`);
}
for (const slug of readdirSync(sourcesRoot).filter(slug => !BOOKS[slug] && !slug.includes('.')))
  console.log(`${slug}: not swept, ${NOT_SWEPT[slug] ?? 'no export is named for it here'}`);
writeFileSync(process.argv[2] ?? 'data/history/store-sweep.json', `${JSON.stringify(report, null, 1)}\n`);
