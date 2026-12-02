export const QURAN_TOOLS = ['ayat', 'ayat-surah', 'branches', 'compare', 'prophets', 'tuhfa', 'words', 'word', 'oaths', 'scenes', 'terms', 'term', 'openings', 'order', 'qiraat'] as const;

const ROOT_OF: Record<string, string> = { '(home)': 'index', '(library)': 'books', '(quran)': 'quran', '(hadith)': 'hadith', '(tarajim)': 'tarajim', '(read)': 'read', '(quizzes)': 'quizzes' };

export function openPage(segments: readonly string[]): { tab: string; page: string } {
  if (segments[0] !== '(tabs)') return { tab: '', page: segments.join('/') };
  const tab = segments[1] ?? '(home)';
  return { tab, page: segments.slice(2).join('/') || ROOT_OF[tab] || tab };
}

export const HIDES_BAR = new Set(['quiz/play', 'quiz/party/[code]']);

const WAYS_BACK = new Set(['search', 'utilities', 'dhikr', 'library', 'book', 'person', 'nasab', 'ties', 'between', 'people',
  'ayah', 'prophets/[slug]', 'about', 'privacy', 'attributions', 'quiz/solo', 'quiz/party']);

export const tapOnOpen = (page: string): 'back' | 'retap' => (WAYS_BACK.has(page) || page.startsWith('hadith-') ? 'back' : 'retap');
