import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import Chip from '@/ui/Chip';
import Folded from '@/ui/Folded';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';
import { QUIZ_ICON } from '@/components/featureIcons';
import { INTERESTS, type SectionId } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedKind, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import { num } from '@shared/quran/arabicNumber';
import { forPhone } from '@/lib/later';

export type TreeLeaf<K extends string> = { key: K; name: string };
export type TreeBranch<K extends string> = { id: string; name: string; Icon: (props: LucideProps) => React.ReactNode; leaves: TreeLeaf<K>[] };
export type TreeSection<K extends string> = { id: string; name: string; branches: TreeBranch<K>[]; leaves?: TreeLeaf<K>[] };

export const branchesOf = (section: SectionId): TreeBranch<FeedQuizKind>[] => INTERESTS.filter(interest => interest.section === section).map(forPhone).filter(interest => interest.quizzes.length)
  .map(interest => ({ id: interest.id, name: interest.name, Icon: QUIZ_ICON[interest.quizzes[0] as FeedKind],
    leaves: interest.quizzes.map(kind => ({ key: kind, name: FEED_QUIZ_NAMES[kind] })) }));

type Picking<K extends string> = { picked?: K | readonly K[]; onPick?: (key: K) => void; palette: Palette };

function leafChips<K extends string>(leaves: readonly TreeLeaf<K>[], { picked, onPick, palette }: Picking<K>) {
  const many = Array.isArray(picked);
  const isOn = (key: K) => many ? (picked as readonly K[]).includes(key) : key === picked;
  return leaves.map(leaf => (
    <Chip key={leaf.key} role={many ? 'checkbox' : 'radio'} check={many} label={leaf.name} on={isOn(leaf.key)} onPress={onPick && (() => onPick(leaf.key))} palette={palette} />
  ));
}

const Leaves = ({ children }: { children: ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;

export default function QuizKindTree<K extends string>({ branches, ...picking }: { branches: readonly TreeBranch<K>[] } & Picking<K>) {
  const { palette } = picking;
  return (
    <View style={{ gap: 20 }}>
      {branches.map(({ id, name, Icon, leaves }) => (
        <View key={id} style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon size={16} color={palette.muted} />
            <Text style={{ flexShrink: 1, color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{name}</Text>
          </View>
          <Leaves>{leafChips(leaves, picking)}</Leaves>
        </View>
      ))}
    </View>
  );
}

export function SectionsTree<K extends string>({ sections, open, onToggle, counted, ...picking }: {
  sections: readonly TreeSection<K>[]; open: ReadonlySet<string>; onToggle: (id: string) => void; counted?: boolean } & Picking<K>) {
  const { palette } = picking;
  const chosen = Array.isArray(picking.picked) ? picking.picked as readonly K[] : [];
  return (
    <View style={{ gap: 12 }}>
      {sections.map(section => {
        const all = [...(section.leaves ?? []), ...section.branches.flatMap(branch => branch.leaves)];
        const taken = num(all.filter(leaf => chosen.includes(leaf.key)).length);
        const isOpen = open.has(section.id);
        return (
          <View key={section.id} style={{ gap: 8, paddingBottom: isOpen ? 10 : 0 }}>
            <Folded credit={section.name} bare open={isOpen} onToggle={() => onToggle(section.id)} palette={palette}
              label={counted ? `${section.name}، ${taken} مختارة من ${num(all.length)}` : undefined}
              extra={counted ? <Text style={{ color: palette.muted, fontSize: 14 }}>{`${taken} من ${num(all.length)}`}</Text> : undefined} />
            {isOpen && section.leaves?.length ? <Leaves>{leafChips(section.leaves, picking)}</Leaves> : null}
            {isOpen && section.branches.length ? <QuizKindTree branches={section.branches} {...picking} /> : null}
          </View>
        );
      })}
    </View>
  );
}
