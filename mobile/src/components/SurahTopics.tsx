import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { sectionStart, surahTopicsOf, type TopicSection } from '@shared/quran/surahTopics';
import { partAt, sectionEnd, surahStrip, type StripPiece } from '@shared/quran/surahRoute';
import { ayahCounts } from '@/lib/mushaf';
import type { Palette } from '@/lib/palette';
import PieceStrip from '@/ui/PieceStrip';
import { ThreadList, ThreadRow } from '@/ui/ThreadList';

const range = (section: TopicSection) => {
  const from = sectionStart(section);
  const to = sectionEnd(section);
  return from === undefined || to === undefined ? '' : from === to ? num(from) : `${num(from)}–${num(to)}`;
};

const pieceLabel = ({ sections }: StripPiece) => {
  const [first, last] = [sections[0] + 1, sections[sections.length - 1] + 1];
  return first === last ? num(first) : `${num(first)}–${num(last)}`;
};

// see docs/plans/surah-topics.md
export default function SurahTopics({ surah, section, ayah, surface, palette, onJump }: {
  surah: number; section: number; ayah?: number; surface: string; palette: Palette; onJump?: (ayah: number) => void;
}) {
  const topics = surahTopicsOf(surah);
  if (!topics) return null;
  const jump = (each: TopicSection) => {
    const start = sectionStart(each);
    return onJump && start !== undefined ? () => onJump(start) : undefined;
  };
  const top = topics.sections[section];
  const part = top ? partAt(top, ayah) : -1;
  const end = (each: TopicSection, here: boolean) => (here && ayah !== undefined ? `الآية ${num(ayah)}` : range(each));
  const pieces = surahStrip(surah).map(piece => ({ from: piece.from, to: piece.to, label: pieceLabel(piece), on: piece.sections.includes(section) }));
  return (
    <View style={{ gap: 6 }}>
      <PieceStrip pieces={pieces} count={ayahCounts.get(surah) ?? 0} at={ayah} palette={palette} />
      <ThreadList palette={palette}>
        {topics.sections.map((each, i) => (
          <View key={i}>
            <ThreadRow number={i + 1} title={each.title} end={end(each, i === section && part < 0)} on={i === section} surface={surface} palette={palette} onPress={jump(each)} />
            {i === section && (each.parts ?? []).map((sub, k) => (
              <ThreadRow key={k} title={sub.title} end={end(sub, k === part)} on={k === part} surface={surface} palette={palette} onPress={jump(sub)} />
            ))}
          </View>
        ))}
      </ThreadList>
    </View>
  );
}
