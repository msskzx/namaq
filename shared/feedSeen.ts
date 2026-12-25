import { shuffled } from './feedPlan';
import { keyStore } from './storage';

export type Seen = Record<string, number>;

const NONE: Seen = {};

function parse(raw: string | null): Seen {
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return NONE;
    const seen: Seen = {};
    for (const [id, day] of Object.entries(parsed)) if (Number.isFinite(day)) seen[id] = Number(day);
    return Object.keys(seen).length ? seen : NONE;
  } catch {
    return NONE;
  }
}

const feed = keyStore('feed-seen', parse);
const kinds = keyStore('feed-shown', parse);
export const readShown = kinds.read;
export function markShown(shown: readonly string[], now = Date.now()) {
  if (shown.length) kinds.write(JSON.stringify({ ...kinds.read(), ...Object.fromEntries(shown.map(kind => [kind, now])) }));
}

export type Opened = Readonly<Record<string, string>>;
const NOTHING_OPENED: Opened = {};
function parseOpened(raw: string | null): Opened {
  try {
    const parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return NOTHING_OPENED;
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
  } catch {
    return NOTHING_OPENED;
  }
}
const opened = keyStore('feed-opened', parseOpened);
export const readOpened = opened.read;
export const subscribeOpened = opened.subscribe;
export const continueAfter = (kind: string, item: string) => opened.write(JSON.stringify({ ...opened.read(), [kind]: item }));

export const readFeedSeen = feed.read;
export const subscribeFeedSeen = feed.subscribe;
export const serverFeedSeen = () => NONE;

export const FEED_AHEAD = 60;
export const FEED_FAR = 100 * FEED_AHEAD;

const AWAY_MS = 30 * 60_000;
let visit = Date.now();
const visitListeners = new Set<() => void>();
export const subscribeVisit = (listener: () => void) => {
  visitListeners.add(listener);
  return () => { visitListeners.delete(listener); };
};
export const serverVisit = () => 0;
let leftAt: number | null = null;
export const visitStart = () => visit;
export function leftVisit(now = Date.now()) { leftAt = now; }
export function backToVisit(now = Date.now()) {
  if (leftAt !== null && now - leftAt >= AWAY_MS) {
    visit = now;
    visitListeners.forEach(listener => listener());
  }
  leftAt = null;
}
export function newVisit(now = Date.now()) {
  visit = now;
  leftAt = null;
  visitListeners.forEach(listener => listener());
}

export function markFeedSeen(ids: string[], now = Date.now()) {
  const seen = feed.read();
  const fresh = ids.filter(id => !(id in seen) || seen[id] < visitStart());
  if (fresh.length) feed.write(JSON.stringify({ ...seen, ...Object.fromEntries(fresh.map(id => [id, now])) }));
}

export const isFresh = (seen: Seen, id: string, since = visitStart()) => !(id in seen) || seen[id] >= since;

export function freshPicks<T>(pick: (offset: number) => T | undefined, idOf: (item: T) => string, seen: Seen, count: number,
  { tries = count + FEED_AHEAD, since = visitStart(), prefer, keep = [] }: { tries?: number; since?: number; prefer?: (item: T) => boolean; keep?: T[] } = {}): T[] {
  if (keep.length >= count) return keep.slice(0, count);
  const need = count - keep.length;
  const liked: T[] = [];
  const fresh: T[] = [];
  const old: T[] = [];
  const taken = new Set(keep.map(idOf));
  for (let offset = 0; offset < tries && liked.length < need && (prefer || fresh.length < need); offset++) {
    const item = pick(offset);
    if (item === undefined || item === null) continue;
    const id = idOf(item);
    if (taken.has(id)) continue;
    taken.add(id);
    if (!isFresh(seen, id, since)) old.push(item);
    else (prefer?.(item) ? liked : fresh).push(item);
  }
  old.sort((a, b) => seen[idOf(a)] - seen[idOf(b)]);
  return [...keep, ...[...liked, ...fresh, ...old].slice(0, need)];
}

export function partsInTurn<T>(parts: readonly (readonly T[])[], idOf: (item: T) => string, seen: Seen, { mix, since = visitStart() }: { mix?: number; since?: number } = {}): T[] {
  const old: T[] = [];
  const turn = parts.map(part => {
    const fresh: T[] = [];
    let last = -1;
    for (const item of part) {
      const when = seen[idOf(item)];
      if (when === undefined || when >= since) fresh.push(item);
      else {
        old.push(item);
        last = Math.max(last, when);
      }
    }
    return { last, fresh };
  });
  const order = (mix === undefined ? turn : shuffled(turn, mix)).sort((a, b) => a.last - b.last);
  const longest = order.reduce((most, { fresh }) => Math.max(most, fresh.length), 0);
  const list: T[] = [];
  for (let i = 0; i < longest; i++) for (const { fresh } of order) if (i < fresh.length) list.push(fresh[i]);
  return list.concat(old);
}

export type Picks<T> = { reset?: readonly unknown[]; list: T[] };
type PickOptions<T> = { tries?: number; since?: number; prefer?: (item: T) => boolean };

export function growPicks<T>(previous: Picks<T> | undefined, reset: readonly unknown[], pick: (offset: number) => T | undefined,
  idOf: (item: T) => string, seen: Seen, count: number, options: PickOptions<T> = {}): Picks<T> {
  const same = previous?.reset?.length === reset.length && reset.every((value, at) => Object.is(value, previous.reset![at]));
  return { reset, list: freshPicks(pick, idOf, seen, count, { ...options, keep: same ? previous.list.slice(0, count) : [] }) };
}

export function growingPicks<T>(holder: { reset?: readonly unknown[]; list: T[] }, reset: unknown[], pick: (offset: number) => T | undefined,
  idOf: (item: T) => string, seen: Seen, count: number, options: PickOptions<T> = {}): T[] {
  const next = growPicks(holder, reset, pick, idOf, seen, count, options);
  holder.reset = next.reset;
  holder.list = next.list;
  return holder.list;
}

export const hasSavedCard = (slot: number) => slot > 0 && slot % 2 === 0;

export function savedOfSlot<T extends { savedAt: number }>(items: readonly T[], day: number, slot: number): T | undefined {
  const turn = slot / 2 - 1;
  if (!hasSavedCard(slot) || turn >= items.length) return undefined;
  const newest = [...items].sort((a, b) => b.savedAt - a.savedAt);
  return newest[(((day + turn) % newest.length) + newest.length) % newest.length];
}
