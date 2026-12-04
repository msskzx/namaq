import { ADHKAR, dhikrReport, reportText, type AdhkarCitation } from '../../shared/adhkar';
import { bookText } from '../../shared/bookText';
import witness from '../../shared/adhkar/author-excerpts.json';
import decisions from '../../shared/adhkar/second-witness.json';
import { pinnedJson } from '../inputs/pinned';
import { bookBody, compare, letters, mistuBody } from './secondWitness';

type Book = { pages: { text: string; vol: string; page: number }[] };
const BOOKS = { 'adhkar-nawawi': 1956, 'nataij-afkar': 30108, 'adhkar-nawawi-mustu': 13566 } as const;
const EDITOR_ADDITIONS: Record<string, string> = { 38: 'قال السيوطي في " تحفة الأبرار بنكت الأذكار "' };
const ARABIC = (n: number) => String(n).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
const asPrinted = (text: string) => text.replace(/ ?\([٠-٩]+\)/g, '').replace(/\s*\n\s*/g, ' ').replace(/ {2,}/g, ' ').trim();

function reportSpans(book: Book, problems: string[]) {
  const all = book.pages.map(page => bookBody(page.text)).join('\n');
  for (const [number, paragraphs] of Object.entries(witness.reports)) {
    const head = new RegExp(`(^|\\n)${ARABIC(Number(number))} - `).exec(all);
    if (!head) { problems.push(`report ${number}: not in the book`); continue; }
    const rest = all.slice(head.index + head[1].length);
    const end = rest.search(new RegExp(`\\n(${ARABIC(Number(number) + 1)} - |<span data-type="title")`));
    let printed = asPrinted(rest.slice(0, end < 0 ? undefined : end).replace(/<[^>]+>/g, ''));
    const added = EDITOR_ADDITIONS[number];
    if (added) printed = printed.slice(0, printed.indexOf(added)).trim();
    if (paragraphs.join(' ') !== printed) problems.push(`report ${number}: the witness file differs from the printed report:\n  book: ${printed}\n  file: ${paragraphs.join(' ')}`);
  }
}

function secondWitness(book: Book, problems: string[], show: boolean) {
  const words = letters(book.pages.map(page => mistuBody(page.text)).join('\n'));
  const shown = new Map(ADHKAR.map(item => [String(item.citation.report), bookText(dhikrReport(item).text)]));
  const joined = ` ${words.join(' ')} `;
  const recorded = new Set(decisions.differences.map(entry => `${entry.report}|${entry.ours}|${entry.theirs}`));
  const seen = new Set<string>();
  for (const number of Object.keys(witness.reports)) {
    const found = compare(shown.get(number) ?? reportText(Number(number)).replace(/^[٠-٩]+ - /, ''), words, joined);
    if (!found) { problems.push(`report ${number}: not found in the second edition`); continue; }
    for (const difference of found) {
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
    check(item.id, item.citation, ...words, item.occasionQuote, item.repeat?.quote, item.virtueQuote, item.instructionQuote, item.noteQuote);
    for (const fix of [...(item.fixes ?? []), ...(item.reportFixes ?? [])]) check(`${item.id} / fix`, fix.citation, fix.quote);
    for (const grade of item.grades) check(`${item.id} / ${grade.scholar}`, grade.citation, grade.quote);
  }
  console.log(problems.length ? problems.join('\n') : `All ${ADHKAR.length} items match the books, and every difference from the second edition has a recorded decision.`);
  process.exitCode = problems.length ? 1 : 0;
}

void main();
