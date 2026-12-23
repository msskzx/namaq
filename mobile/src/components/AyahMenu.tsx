import { useMemo } from 'react';
import { View } from 'react-native';
import { Bookmark, Copy, EyeOff, FileText, Lightbulb, LightbulbOff, NotebookPen, Play, ScanSearch, Send, TableOfContents } from 'lucide-react-native';
import { hasQiraat } from '@shared/quran/qiraatData';
import { NOTE_NAME } from '@shared/quran/selection';
import { hasTrees } from '@/lib/branchList';
import { compareTargetsOfAyah } from '@/lib/compare';
import type { Palette } from '@/lib/theme';
import ActButton, { type ButtonBox } from '@/ui/ActButton';
import FloatingMenu from '@/ui/FloatingMenu';
import Chip from '@/ui/Chip';
import { CHIP_ROW_GAP } from '@/ui/tapSize';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { FEATURE_ICON } from './featureIcons';

export function useAyahMenuFacts(key: string | null | undefined) {
  const trees = useMemo(() => !!key && hasTrees(key), [key]);
  const compare = useMemo(() => !!key && compareTargetsOfAyah(key).length > 0, [key]);
  return { readings: !!key && hasQiraat(key), trees, compare };
}

type Act = () => void;

export type PartKind = 'forgot' | 'save';
export type PartBubble = { box: ButtonBox; kind: PartKind };

const PART_LOOK = {
  forgot: { title: 'ما نسيت', ayah: (on: boolean) => (on ? 'تذكّرت الآية' : 'نسيت الآية'), part: (on: boolean, part: string) => `${on ? 'تذكّرت' : 'نسيت'} «${part}»` },
  save: { title: 'ما تحفظه', ayah: (on: boolean) => (on ? 'أزلها من المحفوظات' : 'احفظ الآية'), part: (on: boolean, part: string) => (on ? `أزل «${part}» من المحفوظات` : `احفظ «${part}»`) },
};

export function PartChoice({ bubble, ayahOn, partOn, part, onAyah, onPart, onClose, top, overlay = false, palette }: { bubble: PartBubble; ayahOn: boolean; partOn: boolean; part: string;
  onAyah: Act; onPart: Act; onClose: Act; top?: number; overlay?: boolean; palette: Palette }) {
  const { box, kind } = bubble;
  const look = PART_LOOK[kind];
  const icon = (on: boolean) => (kind === 'save' ? Bookmark : on ? LightbulbOff : Lightbulb);
  const tint = kind === 'save' ? { tint: palette.green, filled: true } : {};
  return (
    <FloatingMenu bubble overlay={overlay} at={{ x: box.x + box.width / 2, y: box.y }} span={box.height} label={look.title} onClose={onClose} top={top} palette={palette}>
      <ActButton wide Icon={icon(ayahOn)} label={look.ayah(ayahOn)} name="الآية" palette={palette} on={ayahOn} onPress={onAyah} {...tint} />
      <ActButton wide Icon={icon(partOn)} label={look.part(partOn, part)} name={part.trim().includes(' ') ? 'الكلمات المختارة' : 'الكلمة المختارة'} palette={palette} on={partOn} onPress={onPart} {...tint} />
    </FloatingMenu>
  );
}

export type AyahMenuActions = {
  ayat?: { keys: readonly string[]; picked: string; onPick: (key: string) => void };
  page?: Act; mushaf?: Act;
  listen?: Act; recite?: Act;
  forgot: { on: boolean; label?: string; onPress?: Act; onPressAt?: (box: ButtonBox) => void; expanded?: boolean };
  save: { on: boolean; label?: string; onPress?: Act; onPressAt?: (box: ButtonBox) => void; expanded?: boolean };
  note: { on: boolean; onPress: Act };
  tafsir: Act; balagha: Act; readings: Act; trees: Act; compare: Act; topics?: Act;
  irab?: Act; meaning?: Act; places?: { label: string; onPress: Act };
  copy: Act; share: Act;
};

export function ayahMenuGroups(facts: ReturnType<typeof useAyahMenuFacts>, act: AyahMenuActions, palette: Palette): React.ReactNode[] {
  const { forgot } = act;
  const surahs = new Set(act.ayat?.keys.map(key => key.split(':')[0]));
  const ayahName = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surahs.size > 1 ? `${surahName(surah)} ${num(ayah)}` : num(ayah); };
  return [
    ...(act.ayat ? [<View key="ayat" style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: CHIP_ROW_GAP, maxWidth: 4 * 56 }}>
      {act.ayat.keys.map(key => <Chip key={key} small role="radio" label={ayahName(key)} on={key === act.ayat!.picked} onPress={() => act.ayat!.onPick(key)} palette={palette}
        accessibilityLabel={`الآية ${ayahName(key)}`} />)}
    </View>] : []),
    <>
      {act.mushaf && <ActButton Icon={FEATURE_ICON.mushaf} label="في المصحف" name="المصحف" palette={palette} onPress={act.mushaf} />}
      {act.listen && <ActButton Icon={Play} label="استمع من هذه الآية" name="استمع" palette={palette} onPress={act.listen} />}
      {act.recite && <ActButton Icon={EyeOff} label="سمّع من هذه الآية" name="سمّع" palette={palette} onPress={act.recite} />}
      <ActButton Icon={forgot.on ? LightbulbOff : Lightbulb} label={forgot.label ?? (forgot.on ? 'تذكّرتها' : 'نسيت الآية')} name="نسيت" palette={palette} on={forgot.on}
        expanded={forgot.expanded} onPress={forgot.onPress} onPressAt={forgot.onPressAt} />
      <ActButton Icon={Bookmark} label={act.save.label ?? (act.save.on ? 'أزلها من المحفوظات' : 'احفظ الآية')} name="احفظ" palette={palette} on={act.save.on} tint={palette.green} filled
        expanded={act.save.expanded} onPress={act.save.onPress} onPressAt={act.save.onPressAt} />
      <ActButton Icon={NotebookPen} label={act.note.on ? 'ما دوّنته عن الآية' : 'دوّن عن الآية'} name={NOTE_NAME} palette={palette} on={act.note.on} onPress={act.note.onPress} />
      <ActButton Icon={Copy} label="انسخ الآية" name="انسخ" palette={palette} onPress={act.copy} />
      <ActButton Icon={Send} label="شارك" name="شارك" palette={palette} onPress={act.share} />
    </>,
    <>
      {act.page && <ActButton Icon={FileText} label="صفحة الآية" name="صفحة الآية" palette={palette} onPress={act.page} />}
      <ActButton Icon={FEATURE_ICON.tafsir} label="تفسير السعدي" name="التفسير" palette={palette} onPress={act.tafsir} />
      {act.irab && <ActButton Icon={FEATURE_ICON.irab} label="إعراب الكلمة" name="الإعراب" palette={palette} onPress={act.irab} />}
      {act.meaning && <ActButton Icon={FEATURE_ICON.words} label="معنى الكلمة" name="المعنى" palette={palette} onPress={act.meaning} />}
      <ActButton Icon={FEATURE_ICON.balagha} label="البلاغة في الآية" name="البلاغة" palette={palette} onPress={act.balagha} />
      {facts.readings && <ActButton Icon={FEATURE_ICON.qiraat} label="القراءات العشر في كلمات الآية" name="القراءات" palette={palette} onPress={act.readings} />}
      {facts.trees && <ActButton Icon={FEATURE_ICON.trees} label="متشابهات الآية" name="المتشابهات" palette={palette} onPress={act.trees} />}
      {facts.compare && <ActButton Icon={FEATURE_ICON.compare} label="في المقارنة" name="المقارنة" palette={palette} onPress={act.compare} />}
      {act.places && <ActButton Icon={ScanSearch} label={act.places.label} name="المواضع" palette={palette} onPress={act.places.onPress} />}
      {act.topics && <ActButton Icon={TableOfContents} label="موضوع الآية في السورة" name="الموضوعات" palette={palette} onPress={act.topics} />}
    </>,
  ];
}
