import RowScroll from '@/ui/RowScroll';
import { useRef, useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { Check, CheckCheck, Pencil, RotateCcw, Sparkles } from 'lucide-react-native';
import { newVisit } from '@shared/feedSeen';
import { CARD_NAMES, DAILY_SECTION, DAILY_TOPICS, FIRST_ITEMS, INTERESTS, interestsAsked, narrowedInterests, pickedItems, SECTIONS, surpriseMe, type ItemKind } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedKind } from '@shared/quiz/feedQuiz';
import { Text } from '@/ui/Text';
import Chip from '@/ui/Chip';
import Toggle from '@/ui/Toggle';
import Sheet, { FullScreen } from '@/ui/Sheet';
import Button, { Row } from '@/ui/Button';
import SettingRow from '@/ui/SettingRow';
import type { Palette } from '@/lib/theme';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { forPhone } from '@/lib/later';
import { QUIZ_ICON } from '@/components/featureIcons';
import { SectionsTree, type TreeSection } from '@/components/QuizKindTree';

export const usePicked = () => useSyncExternalStore(pickedItems.subscribe, pickedItems.read, pickedItems.server);

export const INTEREST_TREE: readonly TreeSection<ItemKind>[] = [
  { id: DAILY_SECTION.id, name: DAILY_SECTION.name, branches: [], leaves: DAILY_TOPICS.map(topic => ({ key: topic.id, name: topic.name })) },
  ...SECTIONS.map(section => ({
    id: section.id, name: section.name,
    branches: INTERESTS.filter(interest => interest.section === section.id).map(forPhone).map(interest => ({
      id: interest.id, name: interest.name, Icon: QUIZ_ICON[interest.quizzes[0] as FeedKind],
      leaves: [...interest.cards.map(kind => ({ key: kind as ItemKind, name: CARD_NAMES[kind] })), ...interest.quizzes.map(kind => ({ key: kind as ItemKind, name: FEED_QUIZ_NAMES[kind] }))],
    })),
  })),
];
const EVERY_ITEM = INTEREST_TREE.flatMap(section => [...(section.leaves ?? []), ...section.branches.flatMap(branch => branch.leaves)]).map(leaf => leaf.key);

export const toggledItem = (list: readonly ItemKind[], kind: ItemKind) => (list.includes(kind) ? list.filter(other => other !== kind) : [...list, kind]);

export const interestsLabel = (picked: readonly ItemKind[]) => {
  const names = INTEREST_TREE.filter(section => [...(section.leaves ?? []), ...section.branches.flatMap(branch => branch.leaves)].some(leaf => picked.includes(leaf.key))).map(section => section.name);
  return names.length ? names.join('، ') : 'الكل';
};

export function InterestPicker({ palette }: { palette: Palette }) {
  const picked = usePicked();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) => setOpen(now => new Set(now.has(id) ? [...now].filter(each => each !== id) : [...now, id]));
  return (
    <View style={{ gap: 14 }}>
      <SectionsTree sections={INTEREST_TREE} open={open} onToggle={toggle} counted picked={picked} onPick={kind => pickedItems.write(toggledItem(picked, kind))} palette={palette} />
      <Row>
        <Button grow Icon={CheckCheck} label="اختر الكل" onPress={() => pickedItems.write(EVERY_ITEM)} />
        <Button grow Icon={RotateCcw} label="استعمل المقترح" onPress={() => pickedItems.write(FIRST_ITEMS)} />
      </Row>
    </View>
  );
}

function SurpriseToggle({ palette }: { palette: Palette }) {
  const on = useSyncExternalStore(surpriseMe.subscribe, surpriseMe.read, surpriseMe.server);
  return <Toggle on={on} onChange={value => { surpriseMe.write(value); newVisit(); }} label="فاجئني من غير اهتماماتي" palette={palette} />;
}

export function InterestsSheet({ open, onClose, palette }: { open: boolean; onClose: () => void; palette: Palette }) {
  const [before, setBefore] = useState<string | null>(null);
  if (open && before === null) setBefore(JSON.stringify(pickedItems.read()));
  const close = () => { onClose(); if (JSON.stringify(pickedItems.read()) !== before) newVisit(); setBefore(null); };
  return (
    <Sheet open={open} onClose={close} palette={palette}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text accessibilityRole="header" style={{ flex: 1, color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>اهتماماتي</Text>
          <Button variant="primary" Icon={Check} label="تم" onPress={close} />
        </View>
        <InterestPicker palette={palette} />
        <SurpriseToggle palette={palette} />
      </ScrollView>
    </Sheet>
  );
}

export function InterestsSetting({ palette }: { palette: Palette }) {
  const picked = usePicked();
  const read = () => JSON.stringify(pickedItems.read());
  const shown = useRef(read());
  const refresh = () => { if (shown.current !== read()) { shown.current = read(); newVisit(); } };
  useOnLeave(refresh);
  return (
    <View style={{ gap: 6 }}>
      <SettingRow Icon={Sparkles} title="اهتماماتي" value={interestsLabel(picked)} onFold={open => { if (open) shown.current = read(); else refresh(); }} palette={palette}>
        <InterestPicker palette={palette} />
      </SettingRow>
      <SurpriseToggle palette={palette} />
    </View>
  );
}

export function InterestsWelcome({ palette }: { palette: Palette }) {
  const asked = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  const [open, setOpen] = useState(!asked);
  if (asked && !open) return null;
  const done = () => { interestsAsked.write(); setOpen(false); newVisit(); };
  return (
    <FullScreen open={open} onClose={done} title="ماذا تحب أن يظهر لك؟" end="إنهاء" palette={palette}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Text style={{ color: palette.muted, fontSize: 16, lineHeight: 26, textAlign: 'right' }}>اخترنا لك ما يناسب البداية. افتح أي قسم لتغيّره.</Text>
        <InterestPicker palette={palette} />
        <Button variant="primary" Icon={Check} label="ابدأ" onPress={done} />
      </ScrollView>
    </FullScreen>
  );
}

const shownInterests = (picked: readonly ItemKind[]) => narrowedInterests(picked).map(interest => interest.id);

export const onlyOf = (only: string | null, picked: readonly ItemKind[]) => (only && shownInterests(picked).includes(only) ? only : null);

export function InterestChips({ only, onOnly, palette }: { only: string | null; onOnly: (id: string | null) => void; palette: Palette }) {
  const picked = usePicked();
  const [editing, setEditing] = useState(false);
  const shown = new Set(shownInterests(picked));
  return (
    <>
      <RowScroll>
        <Chip label="لك" role="radio" on={!only} onPress={() => onOnly(null)} palette={palette} />
        {INTERESTS.filter(interest => shown.has(interest.id)).map(interest => <Chip key={interest.id} role="radio" label={interest.name} on={only === interest.id} onPress={() => onOnly(only === interest.id ? null : interest.id)} palette={palette} />)}
        <Chip label="" Icon={Pencil} on={false} onPress={() => setEditing(true)} accessibilityLabel="عدّل اهتماماتي" palette={palette} />
      </RowScroll>
      <InterestsSheet open={editing} onClose={() => setEditing(false)} palette={palette} />
    </>
  );
}
