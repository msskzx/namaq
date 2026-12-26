import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { around, besideLayout } from '@/lib/settings';
import type { Palette } from '@/lib/theme';
import { MiniBlock, MiniLine, MiniPicture } from '@/ui/MiniPicture';
import { Tile } from './ThemeTiles';

export const AROUND_NAMES = { off: 'الآية وحدها', on: 'مع ما حولها' } as const;
export const BESIDE_NAMES = { off: 'بحسب الطول', on: 'متجاورتان دائمًا' } as const;

function Choices({ title, about, options, on, choose, palette }: { title: string; about: string; options: { name: string; value: boolean; picture: ReactNode }[]; on: boolean; choose: (on: boolean) => void; palette: Palette }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.ink, fontSize: 15 }}>{title}</Text>
      <Text style={{ color: palette.muted, fontSize: 13 }}>{about}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={title} style={{ flexDirection: 'row', gap: 10 }}>
        {options.map(({ name, value, picture }) => <Tile key={name} name={name} on={on === value} onPress={() => choose(value)} palette={palette}>{picture}</Tile>)}
      </View>
    </View>
  );
}

export function AroundTiles({ palette }: { palette: Palette }) {
  const [on, setOn] = around.use();
  return (
    <Choices title="الآيات قبلها وبعدها" about="حين تفتح آية متشابهة أو مقارنة." on={on} choose={setOn} palette={palette} options={[
      { name: AROUND_NAMES.off, value: false, picture: <MiniPicture palette={palette}><MiniLine palette={palette} marked /></MiniPicture> },
      { name: AROUND_NAMES.on, value: true, picture: <MiniPicture palette={palette}><MiniLine palette={palette} /><MiniLine palette={palette} /><MiniLine palette={palette} marked /><MiniLine palette={palette} /><MiniLine palette={palette} /></MiniPicture> },
    ]} />
  );
}

export function BesideTiles({ palette }: { palette: Palette }) {
  const [on, setOn] = besideLayout.use();
  const pair = <View style={{ flex: 1, flexDirection: 'row', gap: 5 }}><MiniBlock palette={palette} lines={4} /><MiniBlock palette={palette} lines={4} /></View>;
  return (
    <Choices title="السورتان في المقارنة" about="بحسب الطول: الآية تحت الآية، والقصة بجانب القصة." on={on} choose={setOn} palette={palette} options={[
      { name: BESIDE_NAMES.off, value: false, picture: <MiniPicture palette={palette}><MiniBlock palette={palette} lines={1} /><MiniBlock palette={palette} lines={1} /></MiniPicture> },
      { name: BESIDE_NAMES.on, value: true, picture: <MiniPicture palette={palette}>{pair}</MiniPicture> },
    ]} />
  );
}
