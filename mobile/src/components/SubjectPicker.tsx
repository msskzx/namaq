import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { counted } from '@shared/quran/arabicNumber';
import type { QuizTopic } from '@shared/quiz/settings';
import QuizKindTree from '@/components/QuizKindTree';
import { SECTION_ICON } from '@/components/featureIcons';
import { kindTrees } from '@/components/QuizForm';
import { Text } from '@/ui/Text';
import Button, { Row } from '@/ui/Button';
import PickRow from '@/ui/PickRow';
import Sheet from '@/ui/Sheet';
import type { Palette } from '@/lib/theme';

export const NAMES_SHOWN = 3;

export function SubjectPicker({ kinds, chosen, onToggle, palette }: { kinds: readonly QuizTopic[]; chosen: readonly QuizTopic[]; onToggle: (kind: QuizTopic) => void; palette: Palette }) {
  const [open, setOpen] = useState<string | null>(null);
  const sections = kindTrees(kinds);
  const shown = sections.find(section => section.id === open);
  return (
    <View>
      {sections.map((section, i) => {
        const names = section.branches.flatMap(branch => branch.leaves).filter(leaf => chosen.includes(leaf.key)).map(leaf => leaf.name);
        return <PickRow key={section.id} title={section.name} Icon={SECTION_ICON[section.id]} rule={i > 0} palette={palette} onPress={() => setOpen(section.id)}
          line={names.length > NAMES_SHOWN ? `اخترت ${counted(names.length, ['نوعًا واحدًا', 'نوعين', 'أنواع', 'نوعًا'])}` : names.join('، ')} />;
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
