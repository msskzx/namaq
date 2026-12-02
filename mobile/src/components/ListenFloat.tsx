import { Headphones } from 'lucide-react-native';
import FloatingBar from '@/ui/FloatingBar';
import { TAB_BAR } from '@/ui/tabBarSpace';
import type { Palette } from '@/lib/theme';
import ListenBar, { LISTEN_BAR } from './ListenBar';

export default function ListenFloat({ screen, clear, lift = 0, onRepeat, palette }: { screen: { width: number; height: number }; clear: { top: number; bottom: number };
  lift?: number; onRepeat: () => void; palette: Palette }) {
  return (
    <FloatingBar id="listen" label="شريط الاستماع" Icon={Headphones} screen={screen} clear={clear} palette={palette}
      start={{ x: screen.width / 2, y: screen.height - clear.bottom - LISTEN_BAR / 2 - lift }}>
      {fold => <ListenBar width={Math.min(screen.width - TAB_BAR.side * 2, 420)} palette={palette} onFold={fold} onRepeat={onRepeat} />}
    </FloatingBar>
  );
}
