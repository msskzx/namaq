import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { Link } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { openWay, useWayHref, type Way } from '../lib/ways';

type Opens = (open: () => void) => ReactNode;

function Opener({ onPress, children }: { onPress?: () => void; children: Opens }) {
  return children(() => onPress?.());
}

export default function ZoomOpen({ way, fill = false, children }: { way: Way; fill?: boolean; children: Opens }) {
  const href = useWayHref(way);
  const reduced = useReducedMotion();
  if (Platform.OS !== 'ios' || !href || reduced) return children(() => openWay(way));
  return (
    <Link href={href} push asChild>
      <Opener>{open => (
        <Link.AppleZoom>
          <View collapsable={false} style={fill ? { flexGrow: 1 } : undefined}>{children(open)}</View>
        </Link.AppleZoom>
      )}</Opener>
    </Link>
  );
}
