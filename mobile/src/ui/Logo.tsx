import { useId, useState } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { logoOutlineSvg, logoSvg } from '@/lib/logo';
import { usePalette, type Palette } from '@/lib/theme';
import { useLater } from '@/lib/hooks/useLater';
import { useOnChange } from '@/lib/hooks/useOnChange';

const useMaskId = () => `nib${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

export default function Logo({ size = 32, palette: given }: { size?: number; palette?: Pick<Palette, 'ink'> }) {
  const theme = usePalette();
  const id = useMaskId();
  return <SvgXml xml={logoSvg((given ?? theme).ink, id)} width={size} height={size} />;
}

export function GrowingLogo({ size = 130, step = 140 }: { size?: number; step?: number }) {
  const { ink } = usePalette();
  const id = useMaskId();
  const [shown, setShown] = useState(0);
  const next = useLater();
  useOnChange([shown, step], () => {
    if (shown >= 2) { next.cancel(); return; }
    next.after(shown === 0 ? 300 : step * 3, () => setShown(count => count + 1));
  });
  return (
    <View style={{ width: size, height: size }}>
      <SvgXml xml={logoOutlineSvg(ink)} width={size} height={size} style={{ position: 'absolute', opacity: shown > 0 ? 1 : 0 }} />
      <SvgXml xml={logoSvg(ink, id)} width={size} height={size} style={{ position: 'absolute', opacity: shown > 1 ? 1 : 0 }} />
    </View>
  );
}
