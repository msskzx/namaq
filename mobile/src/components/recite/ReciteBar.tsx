import { useState } from 'react';
import { View } from 'react-native';
import { CircleStop, Ellipsis, Mic, Minimize2, RotateCcw, Settings, X } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import ActButton from '@/ui/ActButton';
import GlassBar from '@/ui/GlassBar';
import IconButton from '@/ui/IconButton';
import { MIN_TAP } from '@/ui/tapSize';
import { Text } from '@/ui/Text';
import VoiceWaves from '@/ui/VoiceWaves';
import { useAfter } from '@/lib/hooks/useAfter';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { openPhoneSettings } from '@/lib/phoneSettings';
import type { Palette } from '@/lib/theme';
import { AyahStep, BackStep, PenSwitch, WordStep } from './RecitePill';
import type { Recite } from './useRecite';
import type { VoiceProblem, VoiceRecite } from './useVoiceRecite';

const PROBLEM: Record<VoiceProblem, string> = {
  denied: 'نمق لا يصل إلى الميكروفون',
  undownloaded: 'تعذّر التنزيل. تأكد من الإنترنت ثم المس «صوت».',
  unheard: 'تعذّر الاستماع. المس «صوت» للمحاولة مرة أخرى.',
};

const voiceNote = ({ problem, downloading, starting }: VoiceRecite) =>
  problem ? PROBLEM[problem]
    : downloading !== null ? `تنزيل لمرة واحدة، ${num(downloading)}٪`
      : starting ? 'لحظة حتى يبدأ الاستماع' : null;

const FOLD_AFTER = 4000;
function FoldsSoon({ onFold }: { onFold: () => void }) {
  useAfter(FOLD_AFTER, onFold);
  return null;
}

const countSize = (at: number, total: number) => {
  const digits = String(at).length + String(total).length;
  return digits <= 4 ? 12 : digits <= 6 ? 10 : 9;
};

export default function ReciteBar({ recite, voice, review, writing, onWriting, onRestart, onClose, onFold, more, palette }: {
  recite: Recite; voice: VoiceRecite; review: { at: number; total: number } | null;
  writing: boolean; onWriting: () => void; onRestart: () => void; onClose: () => void; onFold: () => void;
  more: boolean; palette: Palette;
}) {
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState(false);
  const spoken = useScreenReader();
  const speaks = voice.available && !review;
  const note = speaks ? voiceNote(voice) : null;
  const listening = voice.on || voice.starting;
  const look = { palette, shrink: true };
  const step = { recite, palette };
  const ayah = <AyahStep {...step} reviewing={!!review} more={more} />;
  const listen = () => { if (writing) onWriting(); voice.toggle(); };
  return (
    <View onTouchStart={() => setHeld(true)} onTouchEnd={() => setHeld(false)} onTouchCancel={() => setHeld(false)}>
      {voice.on && !held && !spoken && <FoldsSoon onFold={onFold} />}
      <GlassBar panel label="أدوات التسميع" style={{ paddingVertical: 0, paddingHorizontal: 4, gap: 0 }}>
        {note && (
          <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: MIN_TAP, paddingHorizontal: 10, maxWidth: 300 }}>
            <Text style={{ color: palette.ink, fontSize: 13, flexShrink: 1, textAlign: 'center' }}>{note}</Text>
            {voice.problem === 'denied' && (
              <IconButton Icon={Settings} name="الإعدادات" label="افتح إعدادات الهاتف" size="small" tone="ink" onPress={openPhoneSettings} />
            )}
          </View>
        )}
        {speaks && voice.on && (
          <View accessible accessibilityLabel="نمق يسمعك" style={{ paddingTop: 12, paddingBottom: 4 }}>
            <VoiceWaves heard={voice.heard} color={palette.ink} wide />
          </View>
        )}
        {open && (
          <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
            <WordStep {...step} />
            {speaks && ayah}
            <BackStep {...step} />
            <PenSwitch {...step} writing={writing} onWriting={onWriting} disabled={listening} />
            {!review && <ActButton {...look} Icon={RotateCcw} label="أخفِ الصفحة وسمّع من أولها" name="أعد الصفحة" onPress={onRestart} />}
            <ActButton {...look} Icon={Minimize2} label="اطوِ الشريط في دائرة" name="اطوِ" onPress={onFold} />
            <ActButton {...look} Icon={X} label="إنهاء التسميع" name="أنهِ" onPress={onClose} />
          </View>
        )}
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          {review && (
            <View accessible accessibilityLabel={`مراجعة ${num(review.at)} من ${num(review.total)}`} style={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
              <Text style={{ color: palette.muted, fontSize: 11 }}>مراجعة</Text>
              <Text style={{ color: palette.muted, fontSize: countSize(review.at, review.total) }}>{num(review.at)} من {num(review.total)}</Text>
            </View>
          )}
          {speaks
            ? <ActButton {...look} Icon={listening ? CircleStop : Mic} label={listening ? 'أوقف الاستماع' : 'سمّع بصوتك وتظهر الكلمات كلما قرأتها'} name={listening ? 'أوقف' : 'صوت'} on={listening} onPress={listen} />
            : ayah}
          <ActButton {...look} Icon={Ellipsis} label={open ? 'أخفِ بقية أدوات التسميع' : 'بقية أدوات التسميع'} name="المزيد" expanded={open} on={open} onPress={() => setOpen(was => !was)} />
        </View>
      </GlassBar>
    </View>
  );
}
