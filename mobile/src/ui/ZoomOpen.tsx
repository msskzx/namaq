import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { Link } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { openWay, useWayHref, type Way } from '../lib/ways';

type Opens = (open: () => void) => ReactNode;

function Opener({ onPress, children }: { onPress?: () => void; children: Opens }) {
  return children(() => onPress?.());
}

export default function ZoomOpen({ way, children }: { way: Way; children: Opens }) {
  const href = useWayHref(way);
  const reduced = useReducedMotion();
  if (Platform.OS !== 'ios' || !href || reduced) return children(() => openWay(way));
  return (
    <Link href={href} push asChild>
      <Opener>{open => (
        <Link.AppleZoom>
          <View collapsable={false}>{children(open)}</View>
        </Link.AppleZoom>
      )}</Opener>
    </Link>
  );
}
