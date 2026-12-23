import { expect, it, vi } from 'vitest';

const readers = vi.hoisted(() => ({
  open: vi.fn(), people: vi.fn(), quran: vi.fn(), books: vi.fn(), history: vi.fn(),
}));
vi.mock('./phoneDb', () => ({ openPhoneDb: readers.open }));
vi.mock('./graphPeople', () => ({ readDirectory: readers.people }));
vi.mock('./loadQuran', () => ({ loadQuran: readers.quran }));
vi.mock('./bookDirectory', () => ({ installBookDirectory: readers.books }));
vi.mock('./graph/history', () => ({ installHistory: readers.history }));
vi.mock('@shared/peopleDirectory', () => ({ installPeople: vi.fn() }));

it('shares one database across concurrent starts and retries a failed reader before marking the app ready', async () => {
  vi.resetModules();
  const { loadAppData } = await import('./appData');
  const db = {};
  readers.open.mockResolvedValue(db);
  readers.quran.mockRejectedValueOnce(Error('unreadable page'));
  const first = loadAppData();
  expect(loadAppData()).toBe(first);
  await expect(first).rejects.toThrow('unreadable page');
  expect(readers.history).not.toHaveBeenCalled();
  await loadAppData();
  await loadAppData();
  expect(readers.open).toHaveBeenCalledTimes(2);
  for (const reader of [readers.people, readers.quran, readers.books, readers.history]) {
    expect(reader).toHaveBeenLastCalledWith(db);
  }
  expect(readers.history).toHaveBeenCalledTimes(1);
});
