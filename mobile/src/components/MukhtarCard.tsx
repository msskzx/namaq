import { MUKHTAR_BOOK, MUKHTAR_EDITION, mukhtarCredit, mukhtarPage, mukhtarPlace, type MukhtarAt } from '@shared/lexicon/mukhtar';
import type { Palette } from '@/lib/theme';
import { SharedCard } from '@/ui/CardShare';
import Preserved from '@/ui/Preserved';

// see docs/plans/muajam.md
export const mukhtarSource = ({ at, entry }: MukhtarAt) => [{ line: MUKHTAR_BOOK, quotes: [{ text: '', cite: mukhtarCredit(entry), url: mukhtarPage(entry), read: { book: 'mukhtar' as const, at } },
  { text: `${MUKHTAR_BOOK}، ${MUKHTAR_EDITION}. النص كما طُبع في هذه الطبعة، من نسخة المكتبة الشاملة التي نشرها موقع تراث. ووُصلت الكلمة بمادتها من جذرها في المدونة القرآنية.` }],
  places: [mukhtarPlace(entry)], editions: [MUKHTAR_EDITION] }];

export default function MukhtarCard({ found, head, lead, palette, selectable = true }: { found: MukhtarAt; head?: React.ReactNode; lead?: React.ReactNode; palette: Palette; selectable?: boolean }) {
  return (
    <SharedCard uncapped="home" palette={palette} pad={[10, 14]} lead={lead} shareHead={head} shareLabel={`شارك مادة ${MUKHTAR_BOOK}`} source={mukhtarSource(found)}
      saves={{ kind: 'mukhtar', item: String(found.at), text: mukhtarCredit(found.entry) }}>
      <Preserved passage={found.passage} quran={palette.quote} selectable={selectable} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </SharedCard>
  );
}
