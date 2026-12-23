import { beforeEach, expect, it, vi } from 'vitest';

const readers = vi.hoisted(() => ({
  open: vi.fn(), text: vi.fn(), people: vi.fn(), study: vi.fn(), books: vi.fn(), history: vi.fn(),
}));
vi.mock('./phoneDb', () => ({ openPhoneDb: readers.open }));
vi.mock('./graph/people', () => ({ readDirectory: readers.people }));
vi.mock('./loadQuran', () => ({ loadQuranText: readers.text, loadQuranStudy: readers.study }));
vi.mock('./bookDirectory', () => ({ installBookDirectory: readers.books }));
vi.mock('./graph/history', () => ({ loadHistory: readers.history }));
vi.mock('@shared/peopleDirectory', () => ({ installPeople: vi.fn() }));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

it('opens the first screen from the mushaf alone, before the rest is read', async () => {
  const { allRead, loadAppData, loadFirstScreen } = await import('./appData');
  readers.open.mockResolvedValue({});
  await loadFirstScreen();
  expect(readers.text).toHaveBeenCalledTimes(1);
  for (const reader of [readers.people, readers.study, readers.books, readers.history]) expect(reader).not.toHaveBeenCalled();
  expect(allRead()).toBe(false);
  await loadAppData();
  expect(readers.text).toHaveBeenCalledTimes(1);
  expect(allRead()).toBe(true);
});

it('shares one read across concurrent starts and retries a failed reader before marking the app ready', async () => {
  const { allRead, loadAppData } = await import('./appData');
  const db = {};
  readers.open.mockResolvedValue(db);
  readers.study.mockRejectedValueOnce(Error('unreadable page'));
  const first = loadAppData();
  expect(loadAppData()).toBe(first);
  await expect(first).rejects.toThrow('unreadable page');
  expect(readers.history).not.toHaveBeenCalled();
  expect(allRead()).toBe(false);
  await loadAppData();
  await loadAppData();
  expect(readers.text).toHaveBeenCalledTimes(1);
  expect(allRead()).toBe(true);
  for (const reader of [readers.text, readers.people, readers.study, readers.books, readers.history]) {
    expect(reader).toHaveBeenLastCalledWith(db);
  }
  expect(readers.history).toHaveBeenCalledTimes(1);
});
