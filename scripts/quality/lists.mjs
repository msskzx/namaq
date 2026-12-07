import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as preserved from '../../shared/preserved.allow.ts';
import { TO_MOVE } from '../../shared/onePager.allow.ts';
import { AWAITING } from '../../shared/ownLabels.allow.ts';

const json = (root, file) => JSON.parse(readFileSync(join(root, file), 'utf8'));
const sum = counts => Object.values(counts).reduce((total, n) => total + n, 0);
const appOrShared = path => !path.startsWith('src/');

export function shrinkOnlyLists(root) {
  const sharedFirst = json(root, 'shared/sharedFirst.baseline.json');
  const quranText = Object.values(json(root, 'shared/quran/oneQuranText.baseline.json')).flat();
  const crawl = json(root, 'e2e/featureCrawl.baseline.json');
  const suppressions = json(root, 'mobile/eslint-suppressions.json');
  const list = (measure, count, source) => ({ measure, count, source });
  return [
    list('screens still drawing a book\'s words from a plain string', preserved.STILL_STRINGS.length, 'preserved.allow STILL_STRINGS'),
    list('files still reading a book\'s data file directly', preserved.STILL_IMPORT_BOOKS.length, 'preserved.allow STILL_IMPORT_BOOKS'),
    list('files drawing a Sahih route from a string', preserved.STILL_ROUTE_STRINGS.length, 'preserved.allow STILL_ROUTE_STRINGS'),
    list('files passing a book\'s quote on as a plain string', preserved.STILL_QUOTE_STRINGS.length, 'preserved.allow STILL_QUOTE_STRINGS'),
    list('files reading a quote\'s .text', preserved.STILL_TEXT_READS.length, 'preserved.allow STILL_TEXT_READS'),
    list('files reading a report\'s parts directly', preserved.STILL_REPORT_READS.length, 'preserved.allow STILL_REPORT_READS'),
    list('files calling a book\'s runs outside Preserved', Object.values(preserved.STILL_RUNS).flat().length, 'preserved.allow STILL_RUNS'),
    list('cited quotes not yet placed in their book', preserved.STILL_UNPLACED_QUOTES.length, 'preserved.allow STILL_UNPLACED_QUOTES'),
    list('hand-made page-to-page swipes left to move to ui/Pager', Object.keys(TO_MOVE).length, 'onePager.allow TO_MOVE'),
    list('files whose «قال فلان:» waits for the owner', AWAITING.length, 'ownLabels.allow AWAITING'),
    list('app controls drawn outside ui/ (files)', `${sum(sharedFirst.appControls)} (${Object.keys(sharedFirst.appControls).length})`, 'sharedFirst.baseline appControls'),
    list('app boxes drawn outside ui/ (files)', `${sum(sharedFirst.appBoxes)} (${Object.keys(sharedFirst.appBoxes).length})`, 'sharedFirst.baseline appBoxes'),
    list('Quran text drawn outside the Quran module, app + shared', quranText.filter(appOrShared).length, 'oneQuranText.baseline'),
    list('Quran text drawn outside the Quran module, with the website', quranText.length, 'oneQuranText.baseline'),
    ...Object.entries(crawl).map(([rule, broken]) => list(`feature crawl: places breaking «${rule}»`, broken.length, 'featureCrawl.baseline')),
    list('entries on the app\'s lint shrink-only list', Object.keys(suppressions).length, 'mobile/eslint-suppressions.json'),
  ];
}
