import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { EyeOff, History, House, LightbulbOff, Mic, Pointer, type LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import Sheet from '@/ui/Sheet';
import Chip from '@/ui/Chip';
import Button from '@/ui/Button';
import CheckRow from '@/ui/CheckRow';
import { Group } from '../FilterFields';
import { firstAyahOfPage } from '@/lib/mushaf';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { counted, num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { juzOf } from '@shared/quran/juz';
import { juzName } from '@shared/quran/mushafMarks';
import { ALL_FORGOTTEN, forgottenBySurah, parseKey, reviewAyatIn, type AyahKey, type ReviewScope } from '@shared/quran/recite';
import { LETTER_MODEL, VOICE_MODEL } from '@shared/quran/voice/model';
import type { Palette } from '@/lib/theme';

export type ReciteStart =
  | { kind: 'page' }
  | { kind: 'ayah' }
  | { kind: 'continue' }
  | { kind: 'forgotten'; scope: ReviewScope; fromPage: boolean };

type Choice = ReciteStart['kind'];
const DOWNLOAD_LINE = `أول مرة: تنزيل ${num(Math.round((VOICE_MODEL.bytes + LETTER_MODEL.bytes) / 1e6))} ميغابايت`;
const ANYWHERE_LINE = 'ابدأ من أي موضع، والمصحف ينتقل إليه';
type Which = 'all' | 'surah' | 'juz' | 'pick';

const forgottenLine = (n: number) => counted(n, ['آية منسية واحدة', 'آيتان منسيتان', 'آيات منسية', 'آية منسية']);
const reviewLabel = (n: number) => `راجع ${counted(n, ['آية واحدة', 'آيتين', 'آيات', 'آية'])}`;
const ayahLine = (key: AyahKey) => { const { surah, ayah } = parseKey(key); return `الآية ${num(ayah)} من سورة ${surahName(surah)}`; };

function scopeOf(which: Which, here: AyahKey, picked: readonly number[]): ReviewScope | null {
  if (which === 'all') return ALL_FORGOTTEN;
  if (which === 'juz') return { kind: 'juz', juz: juzOf(here) };
  if (which === 'surah') return { kind: 'surahs', surahs: [parseKey(here).surah] };
  return picked.length ? { kind: 'surahs', surahs: [...picked] } : null;
}

function StartRow({ on, onPress, Icon, title, line, palette }: { on: boolean; onPress: () => void; Icon: (props: LucideProps) => React.ReactNode; title: string; line: string; palette: Palette }) {
  return (
    <CheckRow radio on={on} onToggle={onPress} label={`${title}، ${line}`} tint={palette.accent} palette={palette}>
      <Icon size={20} color={palette.ink} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{title}</Text>
        <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{line}</Text>
      </View>
    </CheckRow>
  );
}

function MemorizePlace({ place, here, onPlace, onUndo, onGo, palette }: { place: number | null; here: boolean; onPlace: (on: boolean) => void; onUndo: (() => void) | null; onGo: () => void; palette: Palette }) {
  const away = !!place && !here;
  const button = onUndo ? <Button label="تراجع" accessibilityLabel="أعِد موضع الحفظ كما كان" onPress={onUndo} />
    : !away && <Button label={here ? 'أزله' : 'اجعله هنا'} accessibilityLabel={here ? 'أزل موضع الحفظ' : 'اجعل هذه الصفحة موضع الحفظ'} onPress={() => onPlace(!here)} />;
  return (
    <View style={{ gap: 10, borderTopWidth: 1, borderColor: palette.rule, paddingTop: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <House size={20} color={palette.ink} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{place ? `موضع حفظك: ${surahName(parseKey(firstAyahOfPage(place)).surah)}، ص ${num(place)}` : 'موضع الحفظ'}</Text>
          <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>تجده في الرئيسية</Text>
        </View>
        {button}
      </View>
      {away && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button grow Icon={EyeOff} label="تابع الحفظ" onPress={onGo} />
          <Button grow label="انقله هنا" accessibilityLabel="انقل موضع الحفظ إلى هذه الصفحة" onPress={() => onPlace(true)} />
        </View>
      )}
    </View>
  );
}

export default function ReciteSheet({ memorize, memorizeHere, onMemorize, onUndoMemorize, onGoMemorize, open, first, page, here, picked, last, forgotten, speaks, downloads, onStart, onClose, palette }: {
  memorize: number | null; memorizeHere: boolean; onMemorize: (on: boolean) => void; onUndoMemorize: (() => void) | null; onGoMemorize: () => void;
  open: boolean; first: 'page' | 'ayah' | 'forgotten'; page: number; here: AyahKey; picked: AyahKey | null; last: AyahKey | null; forgotten: readonly AyahKey[]; speaks: boolean; downloads: boolean;
  onStart: (start: ReciteStart, aloud: boolean) => void; onClose: () => void; palette: Palette;
}) {
  const [choice, setChoice] = useState<Choice>(first);
  const [more, setMore] = useState(false);
  const [which, setWhich] = useState<Which>('all');
  const [surahs, setSurahs] = useState<number[]>([]);
  const [fromPage, setFromPage] = useState(first !== 'forgotten');
  useOnChange([open], () => {
    if (!open) return;
    const review = first === 'forgotten' && forgotten.length > 0;
    setChoice(review ? 'forgotten' : first === 'ayah' && picked ? 'ayah' : 'page');
    setMore(review);
    setFromPage(first !== 'forgotten');
  });

  const counts = useMemo(() => forgottenBySurah(forgotten), [forgotten]);
  const hereSurah = parseKey(here).surah;
  const inSurah = reviewAyatIn(forgotten, { kind: 'surahs', surahs: [hereSurah] }).length;
  const inJuz = reviewAyatIn(forgotten, { kind: 'juz', juz: juzOf(here) }).length;
  const shownWhich: Which = (which === 'surah' && !inSurah) || (which === 'juz' && !inJuz) ? 'all' : which;
  const scope = scopeOf(shownWhich, here, surahs.filter(surah => counts.some(row => row.surah === surah)));
  const chosen = scope ? reviewAyatIn(forgotten, scope).length : 0;
  const reviewing = choice === 'forgotten';
  const toggleSurah = (surah: number) => setSurahs(was => (was.includes(surah) ? was.filter(n => n !== surah) : [...was, surah].sort((a, b) => a - b)));
  const start = (aloud: boolean) => {
    if (!reviewing) return onStart({ kind: choice }, aloud);
    if (scope && chosen) onStart({ kind: 'forgotten', scope, fromPage }, false);
  };
  const aloud = speaks && !reviewing;
  const fromAyah = choice === 'ayah' && picked;
  const pageLine = `الصفحة ${num(page)}، سورة ${surahName(hereSurah)}`;

  return (
    <Sheet open={open} onClose={onClose} palette={palette} title={undefined}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8, gap: more ? 14 : 6 }}>
        {!more && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ flex: 1, color: palette.ink, fontSize: 16, textAlign: 'right' }}>{fromAyah ? ayahLine(fromAyah) : aloud && downloads ? DOWNLOAD_LINE : aloud ? ANYWHERE_LINE : pageLine}</Text>
            <Button variant="plain" label="المزيد" accessibilityLabel="المزيد من طرق التسميع" onPress={() => setMore(true)} />
          </View>
        )}
        {more && <View accessibilityRole="radiogroup" accessibilityLabel="من أين تبدأ؟" style={{ gap: 2 }}>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right', marginBottom: 4 }}>من أين تبدأ؟</Text>
          <StartRow on={choice === 'page'} onPress={() => setChoice('page')} Icon={EyeOff} title="من أول الصفحة" line={pageLine} palette={palette} />
          {picked && <StartRow on={choice === 'ayah'} onPress={() => setChoice('ayah')} Icon={Pointer} title="من الآية المختارة" line={ayahLine(picked)} palette={palette} />}
          {last && <StartRow on={choice === 'continue'} onPress={() => setChoice('continue')} Icon={History} title="تابع من حيث توقفت" line={ayahLine(last)} palette={palette} />}
          {forgotten.length > 0 && <StartRow on={reviewing} onPress={() => setChoice('forgotten')} Icon={LightbulbOff} title="ما نسيت" line={forgottenLine(forgotten.length)} palette={palette} />}
        </View>}
        {reviewing && (
          <View style={{ gap: 14 }}>
            <Group title="أي المنسي؟" palette={palette}>
              <Chip check role="radio" label="كله" count={forgotten.length} on={shownWhich === 'all'} onPress={() => setWhich('all')} palette={palette} />
              {inSurah > 0 && <Chip check role="radio" label={`سورة ${surahName(hereSurah)}`} count={inSurah} on={shownWhich === 'surah'} onPress={() => setWhich('surah')} palette={palette} />}
              {inJuz > 0 && <Chip check role="radio" label={`الجزء ${juzName(juzOf(here))}`} count={inJuz} on={shownWhich === 'juz'} onPress={() => setWhich('juz')} palette={palette} />}
              {counts.length > 1 && <Chip check role="radio" label="سور أختارها" on={shownWhich === 'pick'} onPress={() => setWhich('pick')} palette={palette} />}
            </Group>
            {shownWhich === 'pick' && (
              <Group title="السور التي فيها منسي" palette={palette}>
                {counts.map(row => <Chip check role="checkbox" key={row.surah} label={surahName(row.surah)} count={row.count} on={surahs.includes(row.surah)} onPress={() => toggleSurah(row.surah)} palette={palette} />)}
              </Group>
            )}
            <Group title="الترتيب" palette={palette}>
              <Chip check role="radio" label="من هذه الصفحة" on={fromPage} onPress={() => setFromPage(true)} palette={palette} />
              <Chip check role="radio" label="من أول المصحف" on={!fromPage} onPress={() => setFromPage(false)} palette={palette} />
            </Group>
          </View>
        )}
        <Button variant="primary" big pill iconFirst Icon={aloud ? Mic : undefined} label={reviewing ? reviewLabel(chosen) : aloud ? 'سمّع بصوتك' : 'ابدأ التسميع'} disabled={reviewing && !chosen} onPress={() => start(aloud)} />
        {(more || fromAyah) && aloud && downloads && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center' }}>{DOWNLOAD_LINE}</Text>}
        {more && aloud && <Button big pill iconFirst Icon={Pointer} label="اكشف الآيات بلمسة" onPress={() => start(false)} />}
        {more && <MemorizePlace place={memorize} here={memorizeHere} onPlace={onMemorize} onUndo={onUndoMemorize} onGo={onGoMemorize} palette={palette} />}
      </ScrollView>
    </Sheet>
  );
}
