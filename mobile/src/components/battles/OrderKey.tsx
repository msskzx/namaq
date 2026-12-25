import { View } from 'react-native';
import type { AppBattle } from '@shared/battles/battle';
import { orderIn } from '@shared/battles/order';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

export default function OrderKey({ year, battles, palette }: { year: number; battles: readonly AppBattle[]; palette: Palette }) {
  const told = orderIn(year);
  if (!told.length) return null;
  const untimed = told.filter(each => each.asTold).flatMap(each => battles.find(battle => battle.slug === each.battle)?.name ?? []);
  return (
    <View>
      <SourceLine sources={sourcesOf(uniqueSources(told.flatMap(each => each.refs.map(citeSource))))} label="مصدر ترتيب الغزوات" small palette={palette} />
      {untimed.length > 0 && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`لم نجد في سير أعلام النبلاء شهرًا محددًا لـ: ${untimed.join('، ')}. فرتبناها كما جاءت فيه.`}</Text>}
    </View>
  );
}
