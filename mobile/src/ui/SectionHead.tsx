import type { LucideProps } from 'lucide-react-native';
import PostHead from '@/ui/PostHead';
import { HeadPictures, type HeadArt } from '@/ui/headArt';
import type { Palette } from '@/lib/theme';

export default function SectionHead({ Icon, art, title, sub, door, palette }: { Icon: (props: LucideProps) => React.ReactNode; art: HeadArt; title: string; sub?: string; door?: boolean; palette: Palette }) {
  return <HeadPictures.Provider value><PostHead Icon={Icon} art={art} title={title} sub={sub} join={false} door={door} palette={palette} /></HeadPictures.Provider>;
}
