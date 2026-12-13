import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { sectionStart, surahTopicsOf, type TopicSection } from '@shared/quran/surahTopics';
import { partAt, sectionEnd, sectionsHolding, surahStrip, type StripPiece } from '@shared/quran/surahRoute';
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
  surah: number; section: number; ayah?: number; surface: string; palette: Palette; onJump?: (from: number, to: number) => void;
}) {
  const topics = surahTopicsOf(surah);
  if (!topics) return null;
  const jump = (each: TopicSection) => {
    const [start, last] = [sectionStart(each), sectionEnd(each)];
    return onJump && start !== undefined ? () => onJump(start, last ?? start) : undefined;
  };
  const lit = ayah === undefined ? [section] : sectionsHolding(surah, ayah);
  const count = ayahCounts.get(surah) ?? 0;
  const end = (each: TopicSection, here: boolean) => (here && ayah !== undefined ? `الآية ${num(ayah)}` : range(each));
  const pieces = surahStrip(surah).map(piece => ({
    from: piece.from, to: piece.to, label: pieceLabel(piece),
    on: ayah === undefined ? piece.sections.includes(section) : ayah >= piece.from && ayah <= piece.to,
  }));
  const said = ayah === undefined ? '' : `الآية ${num(ayah)} من ${num(count)}، ${lit.length ? lit.map(i => `في القسم ${num(i + 1)} من ${num(topics.sections.length)}: ${topics.sections[i].title}`).join('، و') : 'بين قسمين'}`;
  return (
    <View style={{ gap: 6 }} accessible={!onJump} accessibilityLabel={onJump ? undefined : said}>
      <PieceStrip pieces={pieces} count={count} at={ayah} palette={palette} onPick={onJump && (piece => onJump(piece.from, piece.to))} />
      <ThreadList palette={palette}>
        {topics.sections.map((each, i) => {
          const on = lit.includes(i);
          const part = on ? partAt(each, ayah) : -1;
          return (
            <View key={i}>
              <ThreadRow number={i + 1} title={each.title} end={end(each, on && part < 0)} on={on} surface={surface} palette={palette} onPress={jump(each)} />
              {on && (each.parts ?? []).map((sub, k) => (
                <ThreadRow key={k} title={sub.title} end={end(sub, k === part)} on={k === part} surface={surface} palette={palette} onPress={jump(sub)} />
              ))}
            </View>
          );
        })}
      </ThreadList>
    </View>
  );
}
