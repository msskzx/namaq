import type { StyleProp, ViewStyle } from 'react-native';
import { ChevronLeft, ChevronsLeft, Mic, Minimize2, PenLine, RotateCcw, Undo2, X, type LucideProps } from 'lucide-react-native';
import IconButton from '@/ui/IconButton';
import ActButton, { ACT_HEIGHT } from '@/ui/ActButton';
import GlassBar from '@/ui/GlassBar';
import CardStrip from '@/ui/CardStrip';
import type { Palette } from '@/lib/theme';
import type { Recite } from './useRecite';
import type { VoiceRecite } from './useVoiceRecite';

export const RECITE_BAR = ACT_HEIGHT + 2;

type Icon = (props: LucideProps) => React.ReactNode;

const VOICE_LABEL = {
  on: 'أوقف الاستماع',
  denied: 'اسمح لنمق بالميكروفون من إعدادات الهاتف',
  ready: 'سمّع بصوتك وتظهر الكلمات كلما قرأتها',
  missing: 'سمّع بصوتك: يُنزَّل نموذج الاستماع مرة واحدة (٢٣ ميغابايت)',
  downloading: 'يُنزَّل نموذج الاستماع، المس للإلغاء',
  failed: 'تعذّر تنزيل نموذج الاستماع، المس للمحاولة مرة أخرى',
  unavailable: '',
} as const;

function Control({ Icon, label, name, onPress, disabled, on, muted, small, palette }: {
  Icon: Icon; label: string; name: string; onPress: () => void; disabled?: boolean; on?: boolean; muted?: boolean; small: boolean; palette: Palette;
}) {
  return small
    ? <IconButton Icon={Icon} name={name} label={label} size="small" tone={muted ? 'muted' : 'ink'} on={on} disabled={disabled} onPress={onPress} />
    : <ActButton Icon={Icon} label={label} name={name} palette={palette} color={muted ? palette.muted : palette.ink} on={on} disabled={disabled} onPress={onPress} shrink />;
}

export default function RecitePill({ recite, voice, writing, onWriting, onClose, onRestart, after, more = false, lead, style, onFold, small = false, strip = false, palette }: {
  recite: Recite; voice?: VoiceRecite; writing: boolean; onWriting: () => void; onClose?: () => void;
  onRestart?: () => void;
  small?: boolean;
  strip?: boolean;
  onFold?: () => void;
  after?: { Icon: Icon; label: string; name: string }; more?: boolean; lead?: React.ReactNode;
  style?: StyleProp<ViewStyle>; palette: Palette;
}) {
  const ended = recite.done || !recite.view?.upcoming;
  const next = recite.done && after ? after : { Icon: ChevronsLeft, label: 'أظهر الآية التالية', name: 'آية' };
  const look = { small, palette };
  const controls = <>
    {lead}
    <Control {...look} Icon={ChevronLeft} label="أظهر الكلمة التالية" name="كلمة" disabled={recite.done} onPress={recite.nextWord} />
    {!recite.party && <Control {...look} Icon={next.Icon} label={next.label} name={next.name} disabled={ended && !more} onPress={recite.nextAyah} />}
    {voice?.available && <Control {...look} Icon={Mic} label={VOICE_LABEL[voice.on ? 'on' : voice.starting ? (voice.state === 'downloading' ? 'downloading' : 'on') : voice.denied ? 'denied' : voice.state]} name="صوت" on={voice.on || voice.starting} disabled={writing || !!recite.view?.gap} onPress={voice.toggle} />}
    <Control {...look} Icon={PenLine} label={writing ? 'أوقف الكتابة' : recite.pen === 'whole' ? 'اكتب كل آية كاملة' : 'اكتب أول كل آية وآخرها'} name="اكتب" on={writing} disabled={recite.party || !!voice?.on} onPress={onWriting} />
    <Control {...look} Icon={Undo2} label="ارجع خطوة" name="تراجع" disabled={recite.atStart} onPress={recite.back} />
    {onRestart && <Control {...look} Icon={RotateCcw} label="أخفِ الصفحة وسمّع من أولها" name="أعد الصفحة" onPress={onRestart} />}
    {onClose && <Control {...look} Icon={X} label="إنهاء التسميع" name="إنهاء" onPress={onClose} />}
    {onFold && <Control {...look} Icon={Minimize2} label="اطوِ الشريط في دائرة" name="اطوِ" muted onPress={onFold} />}
  </>;
  return strip
    ? <CardStrip label="أدوات التسميع">{controls}</CardStrip>
    : <GlassBar label="أدوات التسميع" style={[small ? null : { height: RECITE_BAR, paddingHorizontal: 4 }, style]} small={small}>{controls}</GlassBar>;
}
