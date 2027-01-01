import { View } from 'react-native';
import { yearTitle } from '@shared/battles/timeline';
import type { AppBattle } from '@shared/battles/battle';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import { openBattle } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { BattleKindIcon } from './KindIcon';

export const yearLine = (battle: Pick<AppBattle, 'year'>) => (battle.year ? `${yearTitle(battle.year.value)} للهجرة` : '');

export default function BattleRow({ battle, onPress, grouped = false, palette }: { battle: AppBattle; onPress?: () => void; grouped?: boolean; palette: Palette }) {
  return (
    <TapRow role={onPress ? 'button' : 'link'} label={onPress ? battle.name : `افتح ${battle.name}`} onPress={onPress ?? (() => openBattle(battle.slug))}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
      {grouped && <BattleKindIcon battle={battle} palette={palette} />}
      <View style={{ flexShrink: 1, flexGrow: 1 }}>
        <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.name}</Text>
        {!grouped && yearLine(battle) ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{yearLine(battle)}</Text> : null}
      </View>
    </TapRow>
  );
}
