import { matchQuotedValue } from './quotedValue';
import { legacyUnreviewed, type Catalog, type Cited } from './types';

const IN_SCOPE_VOLUMES = [4, 5];

const UTTERANCE_TEXT_FIELDS = ['speakerName', 'grading', 'occasion'] as const;

export interface QuotedValue {
  readonly subject: string;
  readonly path: string;
  readonly value: string;
  readonly claims: readonly string[];
}

type Quote = { volume: string; quote: string };

export type ReportStatus = 'pass' | 'fail' | 'out-of-scope' | 'no-evidence' | 'unresolved';

export interface ReportRow {
  readonly subject: string;
  readonly path: string;
  readonly status: ReportStatus;
  readonly detail?: string;
}

export function collectQuotedValues(catalog: Catalog): QuotedValue[] {
  const values: QuotedValue[] = [];
  const add = (subject: string, path: string, cited: Cited<string> | undefined) => {
    if (!cited || cited.claims === legacyUnreviewed) return;
    values.push({ subject, path, value: cited.value, claims: cited.claims });
  };

  catalog.battles.forEach((battle) => {
    const at = `battles/${battle.slug}`;
    battle.participants.forEach((entry) => add(at, `${at}.${entry.person}.summary`, entry.summary));
  });

  catalog.events.forEach((event) => {
    const at = `events/${event.slug}`;
    add(at, `${at}.location`, event.fields.location);
    add(at, `${at}.description`, event.fields.description);
  });

  catalog.utterances.forEach((utterance) => {
    const at = `utterances/${utterance.slug}`;
    add(at, `${at}.textArabic`, utterance.textArabic);
    UTTERANCE_TEXT_FIELDS.forEach((field) => add(at, `${at}.${field}`, utterance.fields[field]));
  });

  return values;
}

export function checkQuotedValues(
  values: readonly QuotedValue[],
  quotesByClaim: ReadonlyMap<string, readonly Quote[]>,
): ReportRow[] {
  return values.map((value) => {
    const row = (status: ReportStatus, detail?: string): ReportRow => ({
      subject: value.subject,
      path: value.path,
      status,
      ...(detail === undefined ? {} : { detail }),
    });
    const missing = value.claims.filter((key) => !quotesByClaim.get(key)?.length);
    if (missing.length === value.claims.length) return row('no-evidence');
    if (missing.length) return row('unresolved', missing.join(', '));
    const quotes = value.claims.flatMap((key) => quotesByClaim.get(key)!);
    if (quotes.some(({ volume }) => !IN_SCOPE_VOLUMES.includes(Number(volume)))) return row('out-of-scope');

    const match = matchQuotedValue(value.value, quotes.map(({ quote }) => quote.split(/\n+/u)));
    if (match.ok) return row('pass');
    return row('fail', `matched «${match.matched}» | next «${match.next}» (${match.reason})`);
  });
}
