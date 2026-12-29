import { useMemo, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useGlobalSearchParams, usePathname } from 'expo-router';
import { Bookmark, Copy, EyeOff, FileText, Lightbulb, LightbulbOff, NotebookPen, Play, Send } from 'lucide-react-native';
import { isPartSaved, savedMarks, toggleAyahBookmark, togglePartBookmark } from '@shared/ayahBookmarks';
import { ayahHref, readAyahMarks, subscribeAyahMarks, toggleForgotten } from '@shared/ayahMarks';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { num } from '@shared/quran/arabicNumber';
import { isForgotten, isPhrase, NOTE_NAME, selectedText, wordKeys, type Selection } from '@shared/quran/selection';
import { surahName } from '@shared/quran/surahNames';
import { useAfterClose } from '@/lib/hooks/useAfterClose';
import { ayahMushafWords, ayahText } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import { openAyahPage } from '@/lib/ways';
import ActBand from '@/ui/ActBand';
import ActButton, { type ButtonBox } from '@/ui/ActButton';
import Chip from '@/ui/Chip';
import FloatingMenu from '@/ui/FloatingMenu';
import type { InSight } from '@/ui/pageLift';
import RowScroll from '@/ui/RowScroll';
import { Tap } from '@/ui/Tap';
import { MIN_TAP } from '@/ui/tapSize';
import { Text } from '@/ui/Text';
import { shareAyah } from './AyahShare';
import AyahSheet from './AyahSheet';
import { FEATURE_ICON } from './featureIcons';

type Act = () => void;
type OnAyah = (key: string) => void;

export type MarkKind = 'forgot' | 'save';
export type AyahMenuOpen = { key: string; words?: Selection; sight?: InSight; palette?: Palette };

const PART_LOOK = {
  forgot: { title: 'ما نسيت', ayah: (on: boolean) => (on ? 'تذكّرت الآية' : 'نسيت الآية'), part: (on: boolean, part: string) => `${on ? 'تذكّرت' : 'نسيت'} «${part}»` },
  save: { title: 'ما تحفظه', ayah: (on: boolean) => (on ? 'أزلها من المحفوظات' : 'احفظ الآية'), part: (on: boolean, part: string) => (on ? `أزل «${part}» من المحفوظات` : `احفظ «${part}»`) },
};
const markIcon = (kind: MarkKind, on: boolean) => (kind === 'save' ? Bookmark : on ? LightbulbOff : Lightbulb);
const markTint = (kind: MarkKind, palette: Palette) => (kind === 'save' ? { tint: palette.green, filled: true } : {});

// see docs/plans/ayah-sheet.md
export default function AyahMenu({ open, ayat, onClose, onMushaf, onListen, onRecite, onNote, onPhrase, onJump, onMarked, onSwipeUp, palette: plain }: { open: AyahMenuOpen | null; onClose: Act; palette: Palette;
  ayat?: { keys: readonly string[]; onPick: OnAyah };
  onMushaf?: OnAyah; onListen: OnAyah; onRecite?: OnAyah; onNote: OnAyah;
  onPhrase: (text: string) => void;
  onJump?: (surah: number, from: number, to: number) => void;
  onSwipeUp?: Act;
  onMarked?: (kind: MarkKind, on: boolean) => void }) {
  const [kept, setKept] = useState(open);
  if (open && open !== kept) setKept(open);
  const [bubble, setBubble] = useState<{ kind: MarkKind; box: ButtonBox } | null>(null);
  if (!open && bubble) setBubble(null);
  const { afterClose, dismissed } = useAfterClose(onClose);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const due = useSyncExternalStore(subscribeAyahMarks, readAyahMarks);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const saved = useMemo(() => savedMarks(bookmarks), [bookmarks]);
  const path = usePathname();
  const params = useGlobalSearchParams<{ key?: string }>();
  if (!kept) return null;

  const { key, words, palette = plain } = kept;
  const [surah, ayah] = key.split(':').map(Number);
  const part = words ? selectedText(ayahMushafWords(key), words) : '';
  const then = (act: Act) => () => { onClose(); act(); };

  const marks = {
    forgot: { ayahOn: !!due[key], partOn: !!words && isForgotten(wordKeys(words), due), onAyah: () => toggleForgotten(key), onPart: () => !!words && toggleForgotten(wordKeys(words)) },
    save: { ayahOn: saved.ayat.has(key), partOn: !!words && isPartSaved(words, saved), onAyah: () => toggleAyahBookmark(key, ayahText(key), ayahHref(key), saved),
      onPart: () => !!words && togglePartBookmark(words, part, ayahHref(key), saved) },
  };
  const mark = (kind: MarkKind, toggle: () => boolean) => () => { const on = toggle(); onClose(); onMarked?.(kind, on); };
  const markButton = (kind: MarkKind, name: string) => {
    const { ayahOn, partOn, onAyah } = marks[kind];
    const on = ayahOn || partOn;
    return (
      <ActButton large shrink Icon={markIcon(kind, on)} name={name} palette={palette} on={on} {...markTint(kind, palette)}
        label={words ? `${name}: الآية أو ما أضاءته` : PART_LOOK[kind].ayah(on)} expanded={words ? bubble?.kind === kind : undefined}
        {...(words ? { onPressAt: (box: ButtonBox) => setBubble(bubble?.kind === kind ? null : { kind, box }) } : { onPress: mark(kind, onAyah) })} />
    );
  };

  const onItsPage = path === '/ayah' && params.key === key;
  const page = onItsPage ? null : (
    <Tap onPress={then(() => openAyahPage(key))} accessibilityRole="button" accessibilityLabel="صفحة الآية"
      style={{ minHeight: MIN_TAP, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <FileText size={20} color={palette.ink} />
      <Text style={{ color: palette.ink, fontSize: 16 }}>صفحة الآية</Text>
    </Tap>
  );
  const surahs = new Set(ayat?.keys.map(each => each.split(':')[0]));
  const nameOf = (each: string) => { const [at, number] = each.split(':').map(Number); return surahs.size > 1 ? `${surahName(at)} ${num(number)}` : num(number); };
  const head = (
    <View style={{ paddingHorizontal: 10, paddingBottom: 4, gap: 8 }}>
      {ayat && ayat.keys.length > 1 && (
        <RowScroll bleed={10} gap={6}>
          {ayat.keys.map(each => <Chip key={each} role="radio" label={nameOf(each)} accessibilityLabel={`الآية ${nameOf(each)}`} on={each === key} onPress={() => ayat.onPick(each)} palette={palette} />)}
        </RowScroll>
      )}
      <ActBand label={`الآية ${num(ayah)} من السورة ${num(surah)}`} palette={palette}>
        {onMushaf && <ActButton large shrink Icon={FEATURE_ICON.mushaf} label="في المصحف" name="المصحف" palette={palette} onPress={then(() => onMushaf(key))} />}
        <ActButton large shrink Icon={Play} label="استمع من هذه الآية" name="استمع" palette={palette} onPress={then(() => onListen(key))} />
        {onRecite && <ActButton large shrink Icon={EyeOff} label="سمّع من هذه الآية" name="سمّع" palette={palette} onPress={then(() => onRecite(key))} />}
        {markButton('forgot', 'نسيت')}
        <ActButton large shrink Icon={NotebookPen} label={notes[key] ? 'ما دوّنته عن الآية' : 'دوّن عن الآية'} name={NOTE_NAME} palette={palette} on={!!notes[key]} onPress={afterClose(() => onNote(key))} />
        {markButton('save', 'احفظ')}
        <ActButton large shrink Icon={Copy} label="انسخ الآية" name="انسخ" palette={palette} onPress={then(() => void Clipboard.setStringAsync(`«${ayahText(key)}»\n${surahName(surah)} ${num(ayah)}`))} />
        <ActButton large shrink Icon={Send} label="شارك" name="شارك" palette={palette} onPress={afterClose(() => shareAyah(key, palette, notes[key]?.text))} />
      </ActBand>
    </View>
  );
  const phrase = words && isPhrase(words) ? { label: `مواضع «${part}» في القرآن`, onOpen: afterClose(() => onPhrase(part)) } : undefined;
  return (
    <AyahSheet open={open && { key, part: phrase ? 'places' : 'tafsir', word: words?.from }} onClose={onClose} palette={palette}
      menu={{ lead: page, head, phrase, onJump, onDismiss: dismissed, onSwipeUp, sight: kept.sight,
        over: bubble && <PartChoice {...bubble} {...marks[bubble.kind]} part={part} onMark={toggle => mark(bubble.kind, toggle)} onClose={() => setBubble(null)} palette={palette} /> }} />
  );
}

function PartChoice({ box, kind, ayahOn, partOn, part, onAyah, onPart, onMark, onClose, palette }: { box: ButtonBox; kind: MarkKind; ayahOn: boolean; partOn: boolean; part: string;
  onAyah: () => boolean; onPart: () => boolean; onMark: (toggle: () => boolean) => Act; onClose: Act; palette: Palette }) {
  const look = PART_LOOK[kind];
  return (
    <>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="أغلق" />
      <FloatingMenu bubble at={{ x: box.x + box.width / 2, y: box.y }} span={box.height} label={look.title} onClose={onClose} palette={palette}>
        <ActButton wide Icon={markIcon(kind, ayahOn)} label={look.ayah(ayahOn)} name="الآية" palette={palette} on={ayahOn} onPress={onMark(onAyah)} {...markTint(kind, palette)} />
        <ActButton wide Icon={markIcon(kind, partOn)} label={look.part(partOn, part)} name={part.trim().includes(' ') ? 'الكلمات المختارة' : 'الكلمة المختارة'} palette={palette} on={partOn} onPress={onMark(onPart)} {...markTint(kind, palette)} />
      </FloatingMenu>
    </>
  );
}
