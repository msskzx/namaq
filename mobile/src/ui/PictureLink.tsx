import type { LucideProps } from 'lucide-react-native';
import SectionHead from '@/ui/SectionHead';
import { Tap } from '@/ui/Tap';
import type { HeadArt } from '@/ui/headArt';
import type { Palette } from '@/lib/theme';

export default function PictureLink({ Icon, art, title, sub, label = title, hint, door, onPress, palette }: {
  Icon: (props: LucideProps) => React.ReactNode; art: HeadArt; title: string; sub?: string; label?: string; hint?: string; door?: boolean; onPress: () => void; palette: Palette;
}) {
  return (
    <Tap onPress={onPress} accessibilityRole="link" accessibilityLabel={label} accessibilityHint={hint} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <SectionHead Icon={Icon} art={art} title={title} sub={sub} door={door} palette={palette} />
    </Tap>
  );
}
