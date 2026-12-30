import { ADHKAR, dhikrReport, reportText, type AdhkarCitation } from '../../shared/adhkar';
import { bookText } from '../../shared/bookText';
import witness from '../../shared/adhkar/author-excerpts.json';
import decisions from '../../shared/adhkar/second-witness.json';
import { pinnedJson } from '../inputs/pinned';
import { compare, gramIndex, letters, mistuBody } from './secondWitness';

type Book = { pages: { text: string; vol: string; page: number }[] };
const BOOKS = { 'adhkar-nawawi': 1956, 'nataij-afkar': 30108, 'adhkar-nawawi-mustu': 13566 } as const;
const ENDS_BEFORE: Record<string, string> = {
  38: 'قال السيوطي في " تحفة الأبرار بنكت الأذكار "',
  115: '(بابُ التعوّذ',
  151: 'فصل:',
  388: 'وروينا في " صحيح مسلم " عن سعد',
  448: 'وروينا في كتاب النسائي',
  526: '٥٢٨ - وروينا',
};
const ARABIC = (n: number) => String(n).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
const asPrinted = (text: string) => text.replace(/ ?\([٠-٩]+\)/g, '').replace(/\s*\n\s*/g, ' ').replace(/ {2,}/g, ' ').trim();

function reportSpans(book: Book, problems: string[]) {
  const all = book.pages.map(page => page.text.split(/\n_{5,}/)[0]).join('\n');
  for (const [number, paragraphs] of Object.entries(witness.reports)) {
    const head = new RegExp(`(^|\\n)${ARABIC(Number(number))} - `).exec(all);
    if (!head) { problems.push(`report ${number}: not in the book`); continue; }
    const rest = all.slice(head.index + head[1].length);
    const end = rest.search(new RegExp(`\\n(${ARABIC(Number(number) + 1)} - |<span data-type="title")`));
    let printed = asPrinted(rest.slice(0, end < 0 ? undefined : end).replace(/<[^>]+>/g, ''));
    const next = ENDS_BEFORE[number];
    if (next) {
      if (!printed.includes(next)) problems.push(`report ${number}: «${next}», where it ends, is not printed there`);
      printed = printed.slice(0, printed.indexOf(next)).trim();
    }
    if (paragraphs.join(' ') !== printed) problems.push(`report ${number}: the witness file differs from the printed report:\n  book: ${printed}\n  file: ${paragraphs.join(' ')}`);
  }
}

function secondWitness(book: Book, problems: string[], show: boolean) {
  const pages = book.pages.map(page => letters(mistuBody(page.text)));
  const words = pages.flat();
  const pageStart = [0];
  for (const page of pages) pageStart.push(pageStart[pageStart.length - 1] + page.length);
  const pinned = decisions.at as Record<string, number>;
  const shown = new Map(ADHKAR.map(item => [String(item.citation.report), bookText(dhikrReport(item).text)]));
  const grams = gramIndex(words);
  const recorded = new Set(decisions.differences.map(entry => `${entry.report}|${entry.ours}|${entry.theirs}`));
  const seen = new Set<string>();
  for (const number of Object.keys(witness.reports)) {
    const page = pinned[number];
    const found = compare(shown.get(number) ?? reportText(Number(number)).replace(/^[٠-٩]+ - /, ''), words, grams, page ? [pageStart[page - 2], pageStart[page + 1]] : undefined);
    if ('missing' in found) { problems.push(`report ${number}: not found in the second edition`); continue; }
    if ('twice' in found) { problems.push(`report ${number}: printed in more than one place in the second edition (pages ${found.twice.map(word => pageStart.findLastIndex(start => start <= word) + 1).join(', ')}); pin its page under "at" in shared/adhkar/second-witness.json`); continue; }
    for (const difference of found.differences) {
      const key = `${number}|${difference.ours}|${difference.theirs}`;
      seen.add(key);
      if (show) console.log(JSON.stringify({ report: Number(number), ...difference }));
      if (!recorded.has(key)) problems.push(`report ${number}: ours «${difference.ours}», ${decisions.edition} «${difference.theirs}»: no recorded decision in shared/adhkar/second-witness.json`);
    }
  }
  for (const key of recorded) if (!seen.has(key)) problems.push(`second-witness.json records a difference the texts no longer have: ${key}`);
}

async function book(id: number): Promise<Book> {
  return pinnedJson<Book>(`turath-${id}`);
}

async function main() {
  const books = { 'adhkar-nawawi': await book(BOOKS['adhkar-nawawi']), 'nataij-afkar': await book(BOOKS['nataij-afkar']), 'adhkar-nawawi-mustu': await book(BOOKS['adhkar-nawawi-mustu']) };
  const problems: string[] = [];
  reportSpans(books['adhkar-nawawi'], problems);
  secondWitness(books['adhkar-nawawi-mustu'], problems, process.argv.includes('--show'));
  const check = (label: string, citation: AdhkarCitation, ...quotes: (string | undefined)[]) => {
    const index = Number(citation.url.split('/').pop());
    const page = books[citation.source].pages[index - 1];
    if (!page) return void problems.push(`${label}: no witness page ${index}`);
    if (page.page !== citation.page || Number(page.vol) !== citation.volume) {
      problems.push(`${label}: link ${index} is printed ${page.vol}/${page.page}, data says ${citation.volume}/${citation.page}`);
    }
    const text = page.text.replace(/<[^>]+>/g, '');
    for (const quote of quotes) if (quote && !text.includes(quote)) problems.push(`${label}: not on the page: ${quote.slice(0, 60)}`);
  };
  for (const item of ADHKAR) {
    let printed = item.content.kind === 'text' ? item.content.text : undefined;
    for (const fix of item.fixes ?? []) printed = printed?.replace(fix.reads, fix.printed);
    const words = item.content.kind === 'text' && item.content.parts ? item.content.parts : [printed];
    check(item.id, item.citation, ...(item.sahih ? [] : [...words, item.occasionQuote, item.repeat?.quote, item.virtueQuote, item.instructionQuote, item.noteQuote]));
    for (const fix of [...(item.fixes ?? []), ...(item.reportFixes ?? [])]) check(`${item.id} / fix`, fix.citation, fix.quote);
    if (item.sahih?.judgment) check(`${item.id} / ${item.sahih.judgment.scholar}`, item.sahih.judgment.citation, item.sahih.judgment.quote);
    for (const narration of item.narrations ?? []) if (!('book' in narration)) {
      check(`${item.id} / narration`, narration.citation, narration.quote);
      check(`${item.id} / ${narration.judgment.scholar}`, narration.judgment.citation, narration.judgment.quote);
    }
    for (const grade of item.grades) check(`${item.id} / ${grade.scholar}`, grade.citation, grade.quote);
  }
  console.log(problems.length ? problems.join('\n') : `All ${ADHKAR.length} items match the books, and every difference from the second edition has a recorded decision.`);
  process.exitCode = problems.length ? 1 : 0;
}

void main();
