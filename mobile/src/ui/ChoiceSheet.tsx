import { View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { usePalette } from '@/lib/theme';
import { Text } from '@/ui/Text';
import Button, { Row } from '@/ui/Button';
import Sheet from '@/ui/Sheet';

type Icon = (props: LucideProps) => React.ReactNode;
export type Choice = { key: string; name: string; label: string; Icon: Icon; accessibilityLabel?: string; onPress: () => void };

export function ChoiceSheet({ open, onClose, title, choices }: { open: boolean; onClose: () => void; title: string; choices: Choice[] }) {
  const palette = usePalette();
  return (
    <Sheet open={open} onClose={onClose} palette={palette}>
      <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>
        <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16 }}>{title}</Text>
        <Row>{choices.map(choice => <Button key={choice.key} grow Icon={choice.Icon} label={choice.label} accessibilityLabel={choice.accessibilityLabel}
          onPress={() => { onClose(); choice.onPress(); }} />)}</Row>
      </View>
    </Sheet>
  );
}
