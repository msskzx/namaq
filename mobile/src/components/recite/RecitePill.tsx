import { ArrowLeft, ChevronLeft, ChevronsLeft, PenLine, Undo2, type LucideProps } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import ActButton, { ACT_HEIGHT } from '@/ui/ActButton';
import GlassBar from '@/ui/GlassBar';
import CardStrip from '@/ui/CardStrip';
import type { Palette } from '@/lib/theme';
import type { Recite } from './useRecite';

export const RECITE_BAR = ACT_HEIGHT + 2;

type Icon = (props: LucideProps) => React.ReactNode;
type Look = { recite: Recite; small?: boolean; palette: Palette };

function Control({ Icon, label, name, onPress, disabled, on, small = false, palette }: {
  Icon: Icon; label: string; name: string; onPress: () => void; disabled?: boolean; on?: boolean; small?: boolean; palette: Palette;
}) {
  return small
    ? <IconButton Icon={Icon} name={name} label={label} size="small" tone="ink" on={on} disabled={disabled} onPress={onPress} />
    : <ActButton Icon={Icon} label={label} name={name} palette={palette} on={on} disabled={disabled} onPress={onPress} shrink />;
}

export const WordStep = ({ recite, ...look }: Look) =>
  <Control {...look} Icon={ChevronLeft} label="أظهر الكلمة التالية" name="كلمة" disabled={recite.done} onPress={recite.nextWord} />;

export function AyahStep({ recite, reviewing = false, more = false, ...look }: Look & { reviewing?: boolean; more?: boolean }) {
  const ended = recite.done || !recite.view?.upcoming;
  const next = reviewing && recite.done ? { Icon: ArrowLeft, label: 'الآية المنسية التالية', name: 'آية منسية' } : { Icon: ChevronsLeft, label: 'أظهر الآية التالية', name: 'آية' };
  return <Control {...look} {...next} disabled={ended && !more} onPress={recite.nextAyah} />;
}

export const PenSwitch = ({ recite: _, writing, onWriting, disabled, ...look }: Look & { writing: boolean; onWriting: () => void; disabled: boolean }) =>
  <Control {...look} Icon={PenLine} label={writing ? 'أوقف الكتابة' : 'اكتب كل آية كاملة'} name="اكتب" on={writing} disabled={disabled} onPress={onWriting} />;

export const BackStep = ({ recite, ...look }: Look) =>
  <Control {...look} Icon={Undo2} label="ارجع خطوة" name="تراجع" disabled={recite.atStart} onPress={recite.back} />;

export default function RecitePill({ recite, writing, onWriting, small = false, strip = false, palette }: {
  recite: Recite; writing: boolean; onWriting: () => void; small?: boolean; strip?: boolean; palette: Palette;
}) {
  const look = { recite, small, palette };
  const controls = <>
    <WordStep {...look} />
    {!recite.party && <AyahStep {...look} />}
    <PenSwitch {...look} writing={writing} onWriting={onWriting} disabled={recite.party} />
    <BackStep {...look} />
  </>;
  return strip
    ? <CardStrip label="أدوات التسميع">{controls}</CardStrip>
    : <GlassBar label="أدوات التسميع" style={small ? null : { height: RECITE_BAR, paddingHorizontal: 4 }} small={small}>{controls}</GlassBar>;
}
