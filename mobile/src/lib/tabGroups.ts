export const QURAN_TOOLS = ['ayat', 'ayat-surah', 'branches', 'compare', 'prophets', 'tuhfa', 'words', 'word', 'oaths', 'terms', 'term', 'openings', 'nazm', 'order-views', 'order', 'qiraat'] as const;

export const SINGULAR = [...QURAN_TOOLS, 'bayquniyya', 'hadith-terms', 'book', 'utilities', 'people'] as const;

const ROOT_OF: Record<string, string> = { '(home)': 'index', '(library)': 'books', '(quran)': 'quran', '(hadith)': 'hadith', '(tarajim)': 'tarajim', '(read)': 'read', '(scenes)': 'scenes', '(quizzes)': 'quizzes' };

export function openPage(segments: readonly string[]): { tab: string; page: string } {
  if (segments[0] !== '(tabs)') return { tab: '', page: segments.join('/') };
  const tab = segments[1] ?? '(home)';
  return { tab, page: segments.slice(2).join('/') || ROOT_OF[tab] || tab };
}

export const FULL_PAGES = new Set(['read', 'mushaf', 'atlas', 'book', 'scene', 'watch', 'play', 'quiz/play', 'quiz/party/[code]']);

export const HIDES_BAR = new Set(['scene', 'watch', 'play', 'quiz/play', 'quiz/party/[code]']);

export const TAB_HOME = { '(home)': '/', '(quran)': '/quran', '(hadith)': '/hadith', '(tarajim)': '/tarajim', '(scenes)': '/scenes' } as const;
export type BarTab = keyof typeof TAB_HOME;
export const TAB_ROOTS = (Object.keys(TAB_HOME) as BarTab[]).map(tab => ROOT_OF[tab]);

export const tapOnOpen = (tab: string, page: string): 'top' | 'root' => (page === ROOT_OF[tab] ? 'top' : 'root');

export const LIT_BY: Record<string, BarTab> = { '(read)': '(quran)', '(library)': '(home)', '(quizzes)': '(home)' };

export const SIDE_ROWS = [
  { row: 'index', label: 'الرئيسية', tab: '(home)', way: '/' },
  { row: 'quran', label: 'القرآن', tab: '(quran)', way: '/quran' },
  { row: 'hadith', label: 'الحديث', tab: '(hadith)', way: '/hadith' },
  { row: 'tarajim', label: 'التراجم', tab: '(tarajim)', way: '/tarajim' },
  { row: 'scenes', label: 'المشاهد', tab: '(scenes)', way: '/scenes' },
  { row: 'quizzes', label: 'الاختبارات', tab: '(quizzes)', way: '/quizzes' },
  { row: 'tools', label: 'الأدوات', tab: '(home)', way: '/tools' },
] as const;
export type SideRow = (typeof SIDE_ROWS)[number]['row'];

export const sideRowOf = (tab: string, page: string): SideRow =>
  (page === 'tools' || tab === '(library)' ? 'tools' : (SIDE_ROWS.find(row => row.tab === tab) ?? SIDE_ROWS.find(row => row.tab === LIT_BY[tab]))?.row ?? 'index');

const lastOpen = new Map<string, string>();

export const noteOpenTab = (tab: string) => { lastOpen.set(LIT_BY[tab] ?? tab, tab); };

export const tabFor = (key: BarTab) => lastOpen.get(key) ?? key;

export type TabsState = { routes: readonly { name: string; state?: { routes: readonly unknown[] } }[] };

const GROUP_OF_HUB: Readonly<Record<string, string>> = { '/': '(home)', '/read': '(read)', '/books': '(library)', '/quizzes': '(quizzes)' };

export const hasPagesAbove = (state: TabsState | undefined, hub: string) =>
  (state?.routes.find(route => route.name === GROUP_OF_HUB[hub])?.state?.routes.length ?? 1) > 1;
