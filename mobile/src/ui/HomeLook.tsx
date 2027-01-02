import { ForcePalette } from '@/lib/theme';
import { OpenCards } from '@/ui/cardContext';
import { HeadPictures } from '@/ui/headArt';

export default function HomeLook({ children }: { children: React.ReactNode }) {
  return <ForcePalette value={null}><OpenCards.Provider value={false}><HeadPictures.Provider value>{children}</HeadPictures.Provider></OpenCards.Provider></ForcePalette>;
}
