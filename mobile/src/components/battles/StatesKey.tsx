import { View } from 'react-native';
import { Flag } from 'lucide-react-native';
import { LANDS } from '@shared/battles/lands';
import { eraLine, ownersLine, STATE_IDS, STATE_NAMES, stateRefs } from '@shared/battles/states';
import { citeSource, uniqueSources, type QuizSource } from '@shared/quiz/sources';
import { sourceById } from '@shared/sources';
import ColourKey from '@/ui/ColourKey';
import { Text } from '@/ui/Text';
import Toggle from '@/ui/Toggle';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import type { Palette } from '@/lib/theme';

function borderSources(year?: number): QuizSource[] {
  const { title, author, edition, link } = sourceById('spruner-menke')!;
  const atlas = { book: title.ar, author: author!.ar, by: 'حدود تقريبية', at: 'صورة الخريطة', edition, url: link.url };
  return uniqueSources([atlas, ...(year === undefined ? [] : stateRefs(LANDS, year).filter(ref => ref.text).map(citeSource))]);
}

export default function StatesKey({ on, onChange, year, palette }: { on: boolean; onChange: (on: boolean) => void; year?: number; palette: Palette }) {
  return (
    <View>
      <Toggle on={on} onChange={onChange} label="حدود الدول" Icon={Flag} palette={palette} />
      {on && <ColourKey items={STATE_IDS.map(state => ({ key: state, label: STATE_NAMES[state], colour: palette.states[state] }))} palette={palette} />}
      {on && year === undefined && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right', paddingTop: 4 }}>اختر سنة لتظهر حدودها</Text>}
      {on && <SourceLine sources={sourcesOf(borderSources(year))} label="مصدر الحدود" small palette={palette} />}
    </View>
  );
}

export function YearNote({ year, palette }: { year: number; palette: Palette }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{eraLine(LANDS, year)}</Text>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{ownersLine(LANDS, year)}</Text>
    </View>
  );
}
