import { View } from 'react-native';
import { Flag, Footprints, KeyRound, Swords, type LucideIcon } from 'lucide-react-native';
import type { AppBattle } from '@shared/battles/battle';
import { BATTLE_KINDS, battleKind, KIND_NAMES, type BattleKind } from '@shared/battles/timeline';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

const ICONS: Record<BattleKind, LucideIcon> = { ghazwah: Flag, sariyyah: Footprints, battle: Swords, fath: KeyRound };

export function KindIcon({ kind, size = 16, color }: { kind: BattleKind; size?: number; color: string }) {
  const Icon = ICONS[kind];
  return <Icon size={size} color={color} strokeWidth={2.25} />;
}

export function BattleKindIcon({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  return <KindIcon kind={battleKind(battle)} size={20} color={palette.ink} />;
}

export function KindLegend({ palette }: { palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 }}>
      {BATTLE_KINDS.map(kind => (
        <View key={kind} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <KindIcon kind={kind} color={palette.ink} />
          <Text style={{ color: palette.muted, fontSize: 13 }}>{KIND_NAMES[kind]}</Text>
        </View>
      ))}
    </View>
  );
}
