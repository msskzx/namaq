import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ChevronLeft, type LucideProps } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import type { QuizTopic } from '@shared/quiz/settings';
import QuizKindTree from '@/components/QuizKindTree';
import { SECTION_ICON } from '@/components/featureIcons';
import { kindTrees } from '@/components/QuizForm';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import Button, { Row } from '@/ui/Button';
import Sheet from '@/ui/Sheet';
import type { Palette } from '@/lib/theme';

const NAMES_SHOWN = 3;

export function PickRow({ title, Icon, line, rule = false, onPress, palette }: { title: string; Icon?: (props: LucideProps) => React.ReactNode; line?: string; rule?: boolean; onPress: () => void; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={line ? `${title}، ${line}` : title}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8, borderTopWidth: rule ? 1 : 0, borderColor: palette.rule }}>
      {Icon && <Icon size={20} color={palette.ink} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{title}</Text>
        {line ? <Text style={{ color: palette.accent, fontSize: 14, textAlign: 'right' }}>{line}</Text> : null}
      </View>
      <ChevronLeft size={18} color={palette.muted} />
    </Tap>
  );
}

export function SubjectPicker({ kinds, chosen, onToggle, palette }: { kinds: readonly QuizTopic[]; chosen: readonly QuizTopic[]; onToggle: (kind: QuizTopic) => void; palette: Palette }) {
  const [open, setOpen] = useState<string | null>(null);
  const sections = kindTrees(kinds);
  const shown = sections.find(section => section.id === open);
  return (
    <View>
      {sections.map((section, i) => {
        const names = section.branches.flatMap(branch => branch.leaves).filter(leaf => chosen.includes(leaf.key)).map(leaf => leaf.name);
        return <PickRow key={section.id} title={section.name} Icon={SECTION_ICON[section.id]} rule={i > 0} palette={palette} onPress={() => setOpen(section.id)}
          line={names.length > NAMES_SHOWN ? `اخترت ${num(names.length)} أنواع` : names.join('، ')} />;
      })}
      <Sheet open={!!shown} onClose={() => setOpen(null)} title={shown?.name} palette={palette}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 20 }}>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>اختر نوعًا أو أكثر، فتأتي أسئلتها مخلوطة في اختبار واحد.</Text>
          {shown && <QuizKindTree branches={shown.branches} picked={chosen} onPick={onToggle} palette={palette} />}
          <Row><Button big variant="primary" label="تم" onPress={() => setOpen(null)} /></Row>
        </ScrollView>
      </Sheet>
    </View>
  );
}
