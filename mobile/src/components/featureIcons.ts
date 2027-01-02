import { Badge, Library, ArrowDownWideNarrow, ArrowLeftRight, BookOpenText, BookMarked, BookSearch, DoorOpen, Gem, GitCommitVertical, Layers, Link2, ListTree, MessagesSquare, Milestone, Network,
  Map as MapIcon, MapPin, NotebookText, Presentation, ScrollText, SunMoon, Swords, TextSearch, Waypoints, type LucideProps } from 'lucide-react-native';
import type { FeedKind } from '@shared/quiz/feedQuiz';
import type { SectionId } from '@shared/interests';
import TreeIcon from './TreeIcon';
import NibIcon from './NibIcon';
import LifeIcon from './LifeIcon';
import type { PostArt } from '@/ui/headArt';

type Icon = (props: LucideProps) => React.ReactNode;

export const FEATURE_ICON = {
  mushaf: BookOpenText, ayat: Badge, tafsir: NotebookText, trees: TreeIcon, compare: ArrowLeftRight, openings: DoorOpen, order: ArrowDownWideNarrow, nazm: Waypoints,
  oaths: SunMoon, words: TextSearch, balagha: Gem, qiraat: Layers, irab: ListTree, tuhfa: BookMarked, prophets: ScrollText,
  scenes: Presentation, person: Milestone, life: LifeIcon, nasab: Network, ties: Link2, battles: Swords, hadith: MessagesSquare,
  chain: GitCommitVertical, stories: ScrollText, adhkar: SunMoon, atlas: MapIcon, place: MapPin, mustalah: Library, lexicon: BookSearch,
} satisfies Record<string, Icon>;

export const QUIZ_FEATURE = {
  SURAH: 'mushaf', RECITE: 'mushaf', ENDS: 'mushaf', ORDER: 'order',
  SURAH_AIM: 'order', BRANCHES: 'trees', COMPARE: 'compare', OPENINGS: 'openings',
  MEANING: 'words', LEXICON_ROOT: 'lexicon', TAFSIR: 'tafsir', BALAGHA: 'balagha', TERM: 'balagha', IRAB: 'irab',
  QIRAAT: 'qiraat', QIRAAT_WHO: 'qiraat', TUHFA_COMPLETE: 'tuhfa', TUHFA_NEXT: 'tuhfa',
  TUHFA_RULE: 'tuhfa', TARAJIM_NASAB: 'nasab', TARAJIM_NASAB_FILL: 'nasab', TARAJIM_VIRTUE: 'person',
  TARAJIM_TIE: 'ties', TARAJIM_LIFE: 'life', TARAJIM_LAQAB: 'person', TARAJIM_KUNYA: 'person', TARAJIM_GROUP: 'person',
  PROPHET_NAMES: 'person', PROPHET_STORY: 'prophets', SIRA: 'battles', HADITH_NARRATOR: 'hadith', HADITH_COMPLETE: 'hadith',
  HADITH_CHAIN: 'chain', SAHIH_KITAB: 'hadith',
  ADHKAR_COMPLETE: 'adhkar', ATLAS_WHERE: 'battles', BAYQUNIYYA_COMPLETE: 'mustalah', LEXICON_OPPOSITE: 'lexicon', LEXICON_THING: 'lexicon', LEXICON_MEANING: 'lexicon', LEXICON_SAME: 'lexicon', LEXICON_NO_SINGULAR: 'lexicon', LEXICON_VOWEL: 'lexicon', LEXICON_PLURAL: 'lexicon', LEXICON_DEFINITION: 'lexicon',
} as const satisfies Record<FeedKind, PostArt>;

export const QUIZ_ICON = Object.fromEntries(Object.entries(QUIZ_FEATURE).map(([kind, feature]) => [kind, FEATURE_ICON[feature]])) as Record<FeedKind, Icon>;

export const SECTION_ICON = { quran: FEATURE_ICON.mushaf, lisan: NibIcon, hadith: FEATURE_ICON.hadith, history: FEATURE_ICON.prophets } satisfies Record<SectionId, Icon>;
