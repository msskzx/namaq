import { loadStorePage } from '../history/sourceStore';
import { matchForm } from './span';

export const nominative = (text: string) => text.replace(/^(?:أبي|أبا|ابي|ابا)(?=\s)/u, 'أبو').replace(/^(?:ذي|ذا)(?=\s)/u, 'ذو');
export const sayerName = (text: string) => nominative(/^[^\s]{2,}[^\sيءى]ا$/u.test(text) ? text.slice(0, -1) : text);
const OPENING_MARK = /[\s(«"]+$/u;
const PAGES_A_LEAD_RUNS = 2;

type Located = { key: string; body: string; start: number; end: number };
type Page = { volume: number; page: string };

// see docs/person-tarjama.md
function prefix(root: string, source: string, chain: Page, first: Page, said: Located, told: Located): string | undefined {
  if (said.key === told.key) return said.end <= told.start ? said.body.slice(said.start, told.start) : undefined;
  const [fromPage, toPage] = [Number(chain.page), Number(first.page)];
  if (!(toPage > fromPage && toPage - fromPage <= PAGES_A_LEAD_RUNS)) return undefined;
  const between = Array.from({ length: toPage - fromPage - 1 }, (_, i) => loadStorePage(root, source, chain.volume, String(fromPage + 1 + i))?.body);
  if (between.some((body) => body == null)) return undefined;
  return [said.body.slice(said.start), ...between, told.body.slice(0, told.start)].join(' ');
}

export function reportLead(root: string, source: string, chain: Page, first: Page, said: Located, told: Located) {
  const lead = prefix(root, source, chain, first, said, told);
  return lead === undefined ? undefined : matchForm(lead).replace(OPENING_MARK, '').trim().replace(/,/g, '،');
}
