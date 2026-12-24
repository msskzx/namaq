import type { LucideProps } from 'lucide-react-native';
import PostHead from '@/ui/PostHead';
import { Tap } from '@/ui/Tap';
import { HeadPictures, type HeadArt } from '@/ui/headArt';
import type { Palette } from '@/lib/theme';

export default function PictureLink({ Icon, art, title, sub, label = title, hint, onPress, palette }: {
  Icon: (props: LucideProps) => React.ReactNode; art: HeadArt; title: string; sub?: string; label?: string; hint?: string; onPress: () => void; palette: Palette;
}) {
  return (
    <Tap onPress={onPress} accessibilityRole="link" accessibilityLabel={label} accessibilityHint={hint} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <HeadPictures.Provider value>
        <PostHead Icon={Icon} art={art} title={title} sub={sub} join={false} palette={palette} />
      </HeadPictures.Provider>
    </Tap>
  );
}
