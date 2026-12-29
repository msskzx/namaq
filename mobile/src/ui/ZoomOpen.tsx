import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { Link, type Href } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { openOnce } from '../lib/openOnce';
import { PAGE_GUTTER } from '../lib/theme';
import { openWay, useWayHref, type Way } from '../lib/ways';

type Opens = (open: () => void) => ReactNode;

function Opener({ way, onPress, children }: { way: Way; onPress?: () => void; children: Opens }) {
  return children(() => openOnce(way as Href, () => onPress?.()));
}

export default function ZoomOpen({ way, fill = false, bleed = false, children }: { way: Way; fill?: boolean; bleed?: boolean; children: Opens }) {
  const href = useWayHref(way);
  const reduced = useReducedMotion();
  if (Platform.OS !== 'ios' || !href || reduced) return children(() => openWay(way));
  return (
    <Link href={href} push asChild>
      <Opener way={way}>{open => (
        <Link.AppleZoom>
          <View collapsable={false} style={{ ...(fill && { flexGrow: 1 }), ...(bleed && { marginHorizontal: -PAGE_GUTTER, paddingHorizontal: PAGE_GUTTER }) }}>{children(open)}</View>
        </Link.AppleZoom>
      )}</Opener>
    </Link>
  );
}
