import { expect, it } from 'vitest';
import { historicalOrigins } from '../../scripts/graph/evaluation/historicalClaims';
import { siyarSource } from '../../src/lib/history/siyarSelection';
import { loadSourceManifest, loadStorePage, pageAnchors } from '../../src/lib/history/sourceStore';

const claims = historicalOrigins().find(origin => origin.dir === 'prophet-muhammad-sira')!.claims;
const volume = loadSourceManifest('.', siyarSource).volumes.find(v => v.number === 1)!;
const firstUnswept = '1/443-p1';
function readChapters() {
  const passages: { anchor: string; text: string }[] = [];
  for (let page = volume.firstPrintedPage!; page <= volume.lastPrintedPage!; page++) {
    if (volume.skippedPrintedPages?.includes(page)) continue;
    const stored = loadStorePage('.', siyarSource, volume.number, String(page));
    if (!stored) throw Error('Missing Sira page ' + page);
    for (const [anchor, text] of pageAnchors(volume.number, String(page), stored.body)) {
      if (anchor === firstUnswept) return passages;
      passages.push({ anchor, text });
    }
  }
  throw Error('Missing chapter boundary ' + firstUnswept);
}

const passages = readChapters();

it("accounts for every section of the Sira before chapter six", () => {
  const cited = new Set(claims.flatMap(c => c.citations.map(ref => ref.passageAnchor)));
  const headings = passages.flatMap(({ text }, i) => text.startsWith('[') && text.endsWith(']') ? [i] : []);
  const gaps = headings.filter((start, i) =>
    !passages.slice(start, headings[i + 1]).some(p => cited.has(p.anchor)));
  const declined = {
    '1/29-p1': "The book's own title",
    '1/29-p4': 'The title of the part that holds these chapters',
    '1/298-p3': 'A heading over غزوة بواط and غزوة العشيرة',
    '1/375-p2': 'A heading over غزوة ذي أمر and غزوة بحران',
    '1/384-p1': 'غزوة قرقرة الكدر, read in #1960, its facts wait for #1830',
  };
  expect(gaps.map(i => passages[i].anchor)).toEqual(Object.keys(declined));
});

it('cites every poem before chapter six in an utterance, starting with the line or its attribution', () => {
  const cited = new Set(claims.filter(c => c.field === 'utterance').flatMap(c => c.citations.map(ref => ref.passageAnchor)));
  const poems: string[][] = [];
  let open: string[] | undefined;
  for (const [i, passage] of passages.entries()) {
    if (!passage.text.includes(' ... ') || passage.text.includes(' ... الحديث')) {
      open = undefined;
      continue;
    }
    if (!open) {
      open = i ? [passages[i - 1].anchor] : [];
      poems.push(open);
    }
    open.push(passage.anchor);
  }
  expect(poems.length).toBeGreaterThan(0);
  const restored = {
    '1/385-p1': 'كعب بن الأشرف on the dead of Badr, restored from the print, read in #1960, waits for #1830',
    '1/385-p8': 'كعب بن الأشرف on Umm al-Fadl, restored from the print, read in #1960, waits for #1830',
  };
  expect(poems.filter(poem => !poem.some(anchor => cited.has(anchor))).map(([first]) => first)).toEqual(Object.keys(restored));
});
