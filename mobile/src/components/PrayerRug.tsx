import Svg, { Path } from 'react-native-svg';

export default function PrayerRug({ size = 24, color }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M6 4.5h12v15H6z" />
      <Path d="M9.5 16.5v-5c0-1.7 1.2-2.6 2.5-3.8 1.3 1.2 2.5 2.1 2.5 3.8v5" />
      <Path d="M8 2v2.5M12 2v2.5M16 2v2.5M8 19.5V22M12 19.5V22M16 19.5V22" />
    </Svg>
  );
}
