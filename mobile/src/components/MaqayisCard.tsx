import { MAQAYIS_BOOK, MAQAYIS_EDITION, maqayisCredit, maqayisPage, maqayisPlace, type MaqayisAt } from '@shared/lexicon/maqayis';
import type { Palette } from '@/lib/theme';
import { SharedCard } from '@/ui/CardShare';
import Preserved from '@/ui/Preserved';

// see docs/plans/muajam.md
export const maqayisSource = ({ entry }: MaqayisAt) => [{ line: MAQAYIS_BOOK, quotes: [{ text: '', cite: maqayisCredit(entry), url: maqayisPage(entry) },
  { text: `${MAQAYIS_BOOK}، ${MAQAYIS_EDITION}. كلام المؤلف وحده بلا حواشي المحقق، من نسخة المكتبة الشاملة التي نشرها موقع تراث. ووُصلت الكلمة بمادتها من جذرها في المدونة القرآنية.` }],
  places: [maqayisPlace(entry)], editions: [MAQAYIS_EDITION] }];

export default function MaqayisCard({ found, head, palette }: { found: MaqayisAt; head?: React.ReactNode; palette: Palette }) {
  return (
    <SharedCard uncapped="home" palette={palette} pad={[10, 14]} shareHead={head} shareLabel={`شارك مادة ${MAQAYIS_BOOK}`} source={maqayisSource(found)}
      saves={{ kind: 'maqayis', item: String(found.at), text: maqayisCredit(found.entry) }}>
      <Preserved passage={found.passage} quran={palette.quote} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </SharedCard>
  );
}
