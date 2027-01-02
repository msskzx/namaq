import { num } from '@shared/quran/arabicNumber';
import { LETTER_MODEL, VOICE_MODEL } from '@shared/quran/voice/model';
import type { VoiceProblem, VoiceRecite } from './useVoiceRecite';

export const RECITE_BY_VOICE = 'سمّع بصوتك';

export const DOWNLOAD_LINE = `أول مرة: تنزيل ${num(Math.round((VOICE_MODEL.bytes + LETTER_MODEL.bytes) / 1e6))} ميغابايت`;

export const problemText = (problem: VoiceProblem) => ({
  denied: 'نمق لا يصل إلى الميكروفون',
  undownloaded: `تعذّر التنزيل. تأكد من الإنترنت ثم المس «${RECITE_BY_VOICE}».`,
  unheard: `تعذّر الاستماع. المس «${RECITE_BY_VOICE}» للمحاولة مرة أخرى.`,
})[problem];

export const startingText = ({ downloading, starting }: VoiceRecite) =>
  downloading !== null ? `تنزيل لمرة واحدة، ${num(downloading)}٪` : starting ? 'لحظة حتى يبدأ الاستماع' : null;
