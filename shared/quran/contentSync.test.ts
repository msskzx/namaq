import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createContentSync } from './contentSync';

const scopes: string[] = [];
const ask = () => createContentSync({ id: 'id', secret: 'secret' })(new URLSearchParams('r=7'));
beforeEach(() => {
  scopes.length = 0;
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    if (url.endsWith('/oauth2/token')) {
      const scope = new URLSearchParams(String(init?.body)).get('scope')!;
      scopes.push(scope);
      if (scope === 'content') return new Response(JSON.stringify({ error: 'invalid_scope' }), { status: 400 });
      return new Response(JSON.stringify({ access_token: 'token', expires_in: 3600 }));
    }
    if (url.includes('/snapshot')) return new Response(JSON.stringify({ records: [{ record_type: 'audio_file', id: 1, verse_key: '1:1', url: 'Alafasy/mp3/001001.mp3' }] }));
    return new Response(JSON.stringify({ sync: { mutations: [{ type: 'RESOURCE_CREATE', snapshot_url: '/snapshot' }], has_more: false, next_sync_token: 'next' } }));
  }));
});
afterEach(() => { vi.unstubAllGlobals(); });

describe('the list of a reciter’s files a phone downloads', () => {
  it('comes with a key that holds only the granular scopes', async () => {
    expect(await ask()).toMatchObject({ status: 200, body: { token: 'next', full: [{ key: '1:1', url: 'https://verses.quran.com/Alafasy/mp3/001001.mp3' }] } });
    expect(scopes).toEqual(['content', 'content.sync.read content.audio.read']);
  });

  it('names the reason when the key is refused', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'invalid_client' }), { status: 401 })));
    expect(await ask()).toEqual({ status: 502, body: { error: 'Sync failed', reason: 'token: 401 invalid_client' } });
  });
});
