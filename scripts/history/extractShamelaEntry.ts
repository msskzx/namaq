import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { bodyMarkdown, extractShamelaPage, notesMarkdown, sliceEntry } from '../../src/lib/history/shamelaEntry';
import { sourcesRoot } from '../../src/lib/history/sourceStore';

const userAgent =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36';

function option(name: string) {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? undefined : process.argv[index + 1];
}

function required(name: string) {
  const value = option(name);
  if (!value) throw new Error(`--${name} is required`);
  return value;
}

async function fetchPage(bookId: string, pageId: number) {
  const url = `https://shamela.ws/book/${bookId}/${pageId}`;
  const response = await fetch(url, { headers: { 'User-Agent': userAgent } });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return new JSDOM(await response.text()).window.document;
}

async function main() {
  const bookId = required('book');
  const from = Number(required('from'));
  const to = Number(required('to'));
  const sourceSlug = required('source-slug');
  const startAnchor = option('start-anchor');
  const endAnchor = option('end-anchor');
  const notesStartMarker = option('notes-start-marker');
  const notesEndMarker = option('notes-end-marker');
  let volume = Number(required('volume'));
  let previousPrinted: number | undefined;

  for (let pageId = from; pageId <= to; pageId += 1) {
    const document = await fetchPage(bookId, pageId);
    const raw = extractShamelaPage(document);
    const page = sliceEntry(raw, {
      startAnchor: pageId === from ? startAnchor : undefined,
      endAnchor: pageId === to ? endAnchor : undefined,
      notesStartMarker: pageId === from ? notesStartMarker : undefined,
      notesEndMarker: pageId === to ? notesEndMarker : undefined,
    });
    if (!page.printedPage) {
      throw new Error(`page ${pageId} has no parseable printed page number; extract it by hand`);
    }
    const printed = Number(page.printedPage);
    if (previousPrinted !== undefined && printed < previousPrinted) volume += 1;
    previousPrinted = printed;

    const printedPage = page.printedPage;
    const volumeDir = join(sourcesRoot, sourceSlug, `v${volume}`);
    const bodyPath = join(volumeDir, `${printedPage}.md`);
    const notesPath = join(volumeDir, `${printedPage}.notes.md`);

    if (existsSync(bodyPath) || existsSync(notesPath)) {
      console.log(
        `  vol ${volume} page ${printedPage}: already in the store — leaving it; ` +
          `merge by hand if this entry also belongs on it (docs/plans/source-page-store.md)`,
      );
    } else {
      mkdirSync(volumeDir, { recursive: true });
      writeFileSync(bodyPath, bodyMarkdown(page));
      const notes = notesMarkdown(page);
      if (notes) writeFileSync(notesPath, notes);
    }

    console.log(`  vol ${volume} page ${printedPage}: ${page.body.length} paragraphs, ${raw.notes.length} note block(s)`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
