import { Badge, Library, ArrowDownWideNarrow, ArrowLeftRight, BookOpenText, BookMarked, BookSearch, DoorOpen, Gem, GitCommitVertical, Layers, Link2, ListTree, MessagesSquare, Milestone, Network,
  Map as MapIcon, MapPin, NotebookText, Presentation, ScrollText, SunMoon, Swords, TextSearch, type LucideProps } from 'lucide-react-native';
import type { FeedKind } from '@shared/quiz/feedQuiz';
import type { SectionId } from '@shared/interests';
import TreeIcon from './TreeIcon';
import NibIcon from './NibIcon';
import LifeIcon from './LifeIcon';

type Icon = (props: LucideProps) => React.ReactNode;

export const FEATURE_ICON = {
  mushaf: BookOpenText, ayat: Badge, tafsir: NotebookText, trees: TreeIcon, compare: ArrowLeftRight, openings: DoorOpen, order: ArrowDownWideNarrow,
  oaths: SunMoon, words: TextSearch, balagha: Gem, qiraat: Layers, irab: ListTree, tuhfa: BookMarked, prophets: ScrollText,
  scenes: Presentation, person: Milestone, life: LifeIcon, nasab: Network, ties: Link2, battles: Swords, hadith: MessagesSquare,
  chain: GitCommitVertical, stories: ScrollText, adhkar: SunMoon, atlas: MapIcon, place: MapPin, mustalah: Library, lexicon: BookSearch,
} satisfies Record<string, Icon>;

export const QUIZ_ICON = {
  SURAH: FEATURE_ICON.mushaf, RECITE: FEATURE_ICON.mushaf, ENDS: FEATURE_ICON.mushaf, ORDER: FEATURE_ICON.order,
  SURAH_AIM: FEATURE_ICON.order, BRANCHES: FEATURE_ICON.trees, COMPARE: FEATURE_ICON.compare, OPENINGS: FEATURE_ICON.openings,
  MEANING: FEATURE_ICON.words, LEXICON_ROOT: FEATURE_ICON.lexicon, TAFSIR: FEATURE_ICON.tafsir, BALAGHA: FEATURE_ICON.balagha, TERM: FEATURE_ICON.balagha, IRAB: FEATURE_ICON.irab,
  QIRAAT: FEATURE_ICON.qiraat, QIRAAT_WHO: FEATURE_ICON.qiraat, TUHFA_COMPLETE: FEATURE_ICON.tuhfa, TUHFA_NEXT: FEATURE_ICON.tuhfa,
  TUHFA_RULE: FEATURE_ICON.tuhfa, TARAJIM_NASAB: FEATURE_ICON.nasab, TARAJIM_NASAB_FILL: FEATURE_ICON.nasab, TARAJIM_VIRTUE: FEATURE_ICON.person,
  TARAJIM_TIE: FEATURE_ICON.ties, TARAJIM_LIFE: FEATURE_ICON.life, TARAJIM_LAQAB: FEATURE_ICON.person, TARAJIM_KUNYA: FEATURE_ICON.person, TARAJIM_GROUP: FEATURE_ICON.person,
  PROPHET_NAMES: FEATURE_ICON.person, PROPHET_STORY: FEATURE_ICON.prophets, SIRA: FEATURE_ICON.battles, HADITH_NARRATOR: FEATURE_ICON.hadith, HADITH_COMPLETE: FEATURE_ICON.hadith,
  HADITH_CHAIN: FEATURE_ICON.chain, SAHIH_KITAB: FEATURE_ICON.hadith,
  ADHKAR_COMPLETE: FEATURE_ICON.adhkar, ATLAS_WHERE: FEATURE_ICON.atlas, BAYQUNIYYA_COMPLETE: FEATURE_ICON.mustalah, LEXICON_OPPOSITE: FEATURE_ICON.lexicon, LEXICON_THING: FEATURE_ICON.lexicon, LEXICON_MEANING: FEATURE_ICON.lexicon, LEXICON_SAME: FEATURE_ICON.lexicon, LEXICON_NO_SINGULAR: FEATURE_ICON.lexicon, LEXICON_VOWEL: FEATURE_ICON.lexicon, LEXICON_PLURAL: FEATURE_ICON.lexicon, LEXICON_DEFINITION: FEATURE_ICON.lexicon,
} satisfies Record<FeedKind, Icon>;

export const SECTION_ICON = { quran: FEATURE_ICON.mushaf, lisan: NibIcon, hadith: FEATURE_ICON.hadith, history: FEATURE_ICON.prophets } satisfies Record<SectionId, Icon>;
