import RowScroll from '@/ui/RowScroll';
import { useRef, useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { Pencil, Shuffle, Sparkles } from 'lucide-react-native';
import { newVisit } from '@shared/feedSeen';
import { ALL_ITEMS, CARD_NAMES, DAILY_SECTION, DAILY_TOPICS, FIRST_ITEMS, INTERESTS, mostVisualFirst, narrowedInterests, pickedItems, SECTIONS, surpriseMe, toggledItem, type ItemKind } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedKind } from '@shared/quiz/feedQuiz';
import Chip from '@/ui/Chip';
import Toggle from '@/ui/Toggle';
import Sheet from '@/ui/Sheet';
import Choices from '@/ui/Choices';
import SettingRow from '@/ui/SettingRow';
import type { Palette } from '@/lib/theme';
import { useReadyOrOwn } from '@/lib/hooks/useReadyOrOwn';
import { heldStore } from '@/lib/hooks/heldStore';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { forPhone } from '@/lib/later';
import { FEATURE_ICON, QUIZ_ICON } from '@/components/featureIcons';
import { SectionsTree, type TreeSection } from '@/components/QuizKindTree';

const settledPicked = heldStore(pickedItems);
export const useSettledPicked = settledPicked.useValue;
export const usePicked = () => useSyncExternalStore(pickedItems.subscribe, pickedItems.read, pickedItems.server);

export const INTEREST_TREE: readonly TreeSection<ItemKind>[] = [
  { id: DAILY_SECTION.id, name: DAILY_SECTION.name, branches: [], leaves: DAILY_TOPICS.map(topic => ({ key: topic.id, name: topic.name })) },
  ...SECTIONS.map(section => ({
    id: section.id, name: section.name,
    branches: INTERESTS.filter(interest => interest.section === section.id).map(forPhone).map(interest => ({
      id: interest.id, name: interest.name, Icon: interest.quizzes.length ? QUIZ_ICON[interest.quizzes[0] as FeedKind] : FEATURE_ICON.scenes,
      leaves: [...interest.cards.map(kind => ({ key: kind as ItemKind, name: CARD_NAMES[kind] })), ...interest.quizzes.map(kind => ({ key: kind as ItemKind, name: FEED_QUIZ_NAMES[kind] }))],
    })),
  })),
];
export const EVERY_ITEM = INTEREST_TREE.flatMap(section => [...(section.leaves ?? []), ...section.branches.flatMap(branch => branch.leaves)]).map(leaf => leaf.key);


export const interestsLabel = (picked: readonly ItemKind[]) => {
  const names = INTEREST_TREE.filter(section => [...(section.leaves ?? []), ...section.branches.flatMap(branch => branch.leaves)].some(leaf => picked.includes(leaf.key))).map(section => section.name);
  return names.length ? names.join('، ') : 'الكل';
};

export function InterestTree({ palette }: { palette: Palette }) {
  const picked = usePicked();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) => setOpen(now => new Set(now.has(id) ? [...now].filter(each => each !== id) : [...now, id]));
  return <SectionsTree sections={INTEREST_TREE} open={open} onToggle={toggle} counted picked={picked.length ? picked : ALL_ITEMS} onPick={kind => pickedItems.write(toggledItem(picked, kind))} palette={palette} />;
}

const sameItems = (a: readonly ItemKind[], b: readonly ItemKind[]) => a.length === b.length && a.every(kind => b.includes(kind));

export function InterestPicker({ palette }: { palette: Palette }) {
  const picked = usePicked();
  settledPicked.useHold();
  const { at, ready, own } = useReadyOrOwn<'first' | 'all', readonly ItemKind[]>({ from: sameItems(picked, FIRST_ITEMS) ? 'first' : !picked.length || sameItems(picked, EVERY_ITEM) ? 'all' : 'own', value: picked, write: pickedItems.write });
  return (
    <View style={{ gap: 14 }}>
      <Choices palette={palette} at={at} choices={[
        { id: 'first', name: 'المقترح', line: 'الأنسب للبداية', pick: () => ready('first', FIRST_ITEMS) },
        { id: 'all', name: 'كل شيء', line: 'كل العلوم وكل أنواع الأسئلة', pick: () => ready('all', EVERY_ITEM) },
        { id: 'own', name: 'أختار بنفسي', line: 'قسمًا قسمًا', pick: () => own(picked) },
      ]} />
      {at === 'own' && <InterestTree palette={palette} />}
    </View>
  );
}

function SurpriseToggle({ palette }: { palette: Palette }) {
  const on = useSyncExternalStore(surpriseMe.subscribe, surpriseMe.read, surpriseMe.server);
  return <Toggle on={on} onChange={value => { surpriseMe.write(value); newVisit(); }} label="فاجئني من غير اهتماماتي" Icon={Shuffle} palette={palette} />;
}

export function InterestsSheet({ open, onClose, palette }: { open: boolean; onClose: () => void; palette: Palette }) {
  const [before, setBefore] = useState<string | null>(null);
  if (open && before === null) setBefore(JSON.stringify(pickedItems.read()));
  const close = () => { onClose(); if (JSON.stringify(pickedItems.read()) !== before) newVisit(); setBefore(null); };
  return (
    <Sheet open={open} onClose={close} palette={palette} title="اهتماماتي">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 14 }}>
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

const shownInterests = (picked: readonly ItemKind[]) => narrowedInterests(picked).map(interest => interest.id);

export const onlyOf = (only: string | null, picked: readonly ItemKind[]) => (only && shownInterests(picked).includes(only) ? only : null);

export function InterestChips({ lead, only, onOnly, palette }: { lead: React.ReactNode; only: string | null; onOnly: (id: string | null) => void; palette: Palette }) {
  const picked = usePicked();
  const [editing, setEditing] = useState(false);
  const shown = mostVisualFirst(narrowedInterests(picked));
  return (
    <>
      <RowScroll contentStyle={{ alignItems: 'center' }}>
        {lead}
        <Chip label="لك" role="radio" on={!only} onPress={() => onOnly(null)} palette={palette} />
        {shown.map(interest => <Chip key={interest.id} role="radio" label={interest.name} on={only === interest.id} onPress={() => onOnly(only === interest.id ? null : interest.id)} palette={palette} />)}
        <Chip label="" Icon={Pencil} on={false} onPress={() => setEditing(true)} accessibilityLabel="عدّل اهتماماتي" palette={palette} />
      </RowScroll>
      <InterestsSheet open={editing} onClose={() => setEditing(false)} palette={palette} />
    </>
  );
}
