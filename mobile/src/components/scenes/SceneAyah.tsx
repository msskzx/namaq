import { useContext, useRef, type ComponentRef } from 'react';
import { View } from 'react-native';
import { ChevronDown, Ellipsis, Pause, Play } from 'lucide-react-native';
import type { SceneLink } from '@shared/scenes/links';
import type { SceneListen } from '@/lib/hooks/useSceneListen';
import { AyahMenuContext } from '@/ui/ayahMenuContext';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';

export const linkedAyat = (links: SceneLink[]) => [...new Set(links.flatMap(link => ('ayah' in link ? [link.ayah] : [])))];

export function ListenButton({ listen: { able, playing, toggle } }: { listen: SceneListen }) {
  if (!able) return null;
  return <IconButton name={playing ? 'أوقف' : 'استمع'} Icon={playing ? Pause : Play} on={playing} label={playing ? 'أوقف التلاوة' : 'استمع إلى آية الصفحة'} onPress={toggle} />;
}

export function ToolsButton({ keys }: { keys: string[] }) {
  const menu = useContext(AyahMenuContext);
  const box = useRef<ComponentRef<typeof View>>(null);
  if (!menu || !keys.length) return null;
  const open = () => box.current?.measureInWindow((x, y, width, height) => menu.open(keys, { x: x + width / 2, y: y + height - 12 }));
  return <View ref={box} collapsable={false}><IconButton name="الأدوات" Icon={Ellipsis} label="أدوات الآية" onPress={open} /></View>;
}

export function RestOfAyah({ onPress }: { onPress: () => void }) {
  return <Button pill label="تتمة الآية" Icon={ChevronDown} accessibilityLabel="انتقل إلى تتمة الآية" onPress={onPress} />;
}
