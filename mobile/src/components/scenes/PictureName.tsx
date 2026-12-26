import { View } from 'react-native';
import OverPicture from '@/ui/OverPicture';
import { Text } from '@/ui/Text';

export default function PictureName({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <View>
      <OverPicture>{color => <Text accessibilityRole="header" style={{ color, fontSize: 24, lineHeight: 34, fontWeight: '700', textAlign: 'right' }}>{name}</Text>}</OverPicture>
      {children}
    </View>
  );
}
