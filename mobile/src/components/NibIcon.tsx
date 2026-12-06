import { View } from 'react-native';
import { PenTool, type LucideProps } from 'lucide-react-native';

export default function NibIcon(props: LucideProps) {
  return <View style={{ transform: [{ rotate: '-90deg' }] }}><PenTool {...props} /></View>;
}
