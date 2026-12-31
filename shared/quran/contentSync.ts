import { audioRows, foldMutations, type AudioRow, type Mutation, type SyncResult } from './recitationSync';
import { RECITERS } from './recitation';

// see docs/audits/2026-11-17-audio-playback.md
export type SyncKeys = { id?: string; secret?: string; env?: string };
export type SyncAnswer = { status: number; body: SyncResult | { resync: true } | { error: string; reason?: string } };

const HOSTS = {
  production: { auth: 'https://oauth2.quran.foundation', api: 'https://apis.quran.foundation/content' },
  prelive: { auth: 'https://prelive-oauth2.quran.foundation', api: 'https://apis-prelive.quran.foundation/content' },
};
const SCOPES = ['content', 'content.sync.read content.audio.read'];
const START_AGAIN = ['resync_required', 'token_filter_mismatch', 'cursor_filter_mismatch', 'cursor_per_page_mismatch'];

class SyncError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) { super(message); }
}

type Page = { mutations?: Mutation[]; has_more?: boolean; next_page_url?: string | null; next_sync_token?: string | null };

export function createContentSync(keys: SyncKeys) {
  const hosts = HOSTS[keys.env === 'prelive' ? 'prelive' : 'production'];
  const id = keys.id?.trim() ?? '';
  const secret = keys.secret?.trim() ?? '';
  let cached: { token: string; until: number } | null = null;
  let scopeAt = 0;

  async function accessToken(fresh: boolean): Promise<string> {
    if (!fresh && cached && cached.until > Date.now()) return cached.token;
    if (!id || !secret) throw new SyncError('Quran Foundation key is not set', 503);
    let failure = '';
    for (let tried = 0; tried < SCOPES.length; tried++) {
      const at = (scopeAt + tried) % SCOPES.length;
      const response = await fetch(`${hosts.auth}/oauth2/token`, {
        method: 'POST',
        headers: { Authorization: `Basic ${btoa(`${id}:${secret}`)}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'client_credentials', scope: SCOPES[at] }).toString(),
        cache: 'no-store',
      });
      if (response.ok) {
        scopeAt = at;
        const body = await response.json() as { access_token: string; expires_in?: number };
        cached = { token: body.access_token, until: Date.now() + ((body.expires_in ?? 3600) - 120) * 1000 };
        return cached.token;
      }
      const body = await response.json().catch(() => ({})) as { error?: string };
      failure = `token: ${response.status}${body.error ? ` ${body.error}` : ''}`;
      if (body.error !== 'invalid_scope') break;
    }
    throw new SyncError(failure, 502, 'token');
  }

  async function get<T>(path: string): Promise<T> {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(`${hosts.api}${path}`, {
        headers: { 'x-auth-token': await accessToken(attempt > 0), 'x-client-id': id },
        cache: 'no-store',
      });
      if (response.status === 401 && attempt === 0) continue;
      if (!response.ok) {
        const body = await response.json().catch(() => ({})) as { error?: { code?: string } | string; code?: string };
        const code = typeof body.error === 'object' ? body.error?.code : body.code ?? body.error;
        throw new SyncError(`${path.split('?')[0]}: ${response.status}${code ? ` ${code}` : ''}`, response.status, code);
      }
      return response.json() as Promise<T>;
    }
    throw new SyncError(`${path.split('?')[0]}: unauthorised`, 502);
  }

  async function sync(reciter: number, token?: string): Promise<SyncResult> {
    const filter = encodeURIComponent(`recitations:${reciter}`);
    let path: string | null = `/api/v4/resources/sync?resources=${filter}&per_page=100${token ? `&sync_token=${encodeURIComponent(token)}` : '&bootstrap=true'}`;
    const mutations: Mutation[] = [];
    let next = token ?? '';
    while (path) {
      const page: Page & { sync?: Page } = await get(path);
      const run: Page = page.sync ?? page;
      mutations.push(...(run.mutations ?? []));
      path = run.has_more && run.next_page_url ? run.next_page_url : null;
      if (!path) next = run.next_sync_token ?? next;
    }
    const snapshots = new Map<string, AudioRow[]>();
    for (const url of new Set(mutations.map(item => item.snapshot_url).filter((item): item is string => !!item))) {
      const snapshot = await get<{ records?: Record<string, unknown>[] }>(url);
      snapshots.set(url, audioRows(snapshot.records ?? []));
    }
    return foldMutations(mutations, snapshots, next);
  }

  return async function answer(params: URLSearchParams): Promise<SyncAnswer> {
    const reciter = Number(params.get('r'));
    if (!RECITERS.some(item => item.id === reciter)) return { status: 400, body: { error: 'Unknown reciter' } };
    try {
      return { status: 200, body: await sync(reciter, params.get('t') || undefined) };
    } catch (error) {
      if (!(error instanceof SyncError)) return { status: 502, body: { error: 'Sync failed', reason: 'network' } };
      if (START_AGAIN.includes(error.code ?? '')) return { status: 200, body: { resync: true } };
      return { status: error.status, body: { error: 'Sync failed', reason: error.message } };
    }
  };
}
