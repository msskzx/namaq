import { View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import Chip from '@/ui/Chip';
import type { Palette } from '@/lib/theme';
import { QUIZ_ICON } from '@/components/featureIcons';
import { INTERESTS, type SectionId } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedKind, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import { forPhone } from '@/lib/later';

export type TreeBranch<K extends string> = { id: string; name: string; Icon: (props: LucideProps) => React.ReactNode; leaves: { key: K; name: string }[] };

export const branchesOf = (section: SectionId): TreeBranch<FeedQuizKind>[] => INTERESTS.filter(interest => interest.section === section).map(forPhone)
  .map(interest => ({ id: interest.id, name: interest.name, Icon: QUIZ_ICON[interest.quizzes[0] as FeedKind],
    leaves: interest.quizzes.map(kind => ({ key: kind, name: FEED_QUIZ_NAMES[kind] })) }));

export default function QuizKindTree<K extends string>({ branches, picked, onPick, palette }: {
  branches: TreeBranch<K>[]; picked?: K | readonly K[]; onPick?: (key: K) => void; palette: Palette }) {
  const many = Array.isArray(picked);
  const isOn = (key: K) => many ? (picked as readonly K[]).includes(key) : key === picked;
  return (
    <View style={{ borderRightWidth: 1.5, borderColor: palette.rule, marginRight: 6, paddingRight: 14, gap: 16 }}>
      {branches.map(branch => (
        <View key={branch.id} style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ position: 'absolute', right: -14, width: 12, borderTopWidth: 1.5, borderColor: palette.rule }} />
            <Chip role="text" label={branch.name} Icon={branch.Icon} on lit palette={palette} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginRight: 10, paddingRight: 12, borderRightWidth: 1, borderStyle: 'dashed', borderColor: `${palette.rule}99` }}>
            {branch.leaves.map(leaf => (
              <Chip key={leaf.key} role={many ? 'checkbox' : 'radio'} check={many} label={leaf.name} on={isOn(leaf.key)} onPress={onPick && (() => onPick(leaf.key))} palette={palette} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
