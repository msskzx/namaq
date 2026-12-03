import { sectionStart, surahTopicsOf, type TopicSection } from './surahTopics';

export type StripPiece = { sections: number[]; from: number; to: number };

export const sectionEnd = (section: TopicSection): number | undefined => section.to ?? (section.parts?.length ? sectionEnd(section.parts[section.parts.length - 1]) : undefined);

export function surahStrip(surah: number): StripPiece[] {
  const pieces: StripPiece[] = [];
  (surahTopicsOf(surah)?.sections ?? []).forEach((section, i) => {
    const from = sectionStart(section);
    const to = sectionEnd(section);
    if (from === undefined || to === undefined) return;
    const last = pieces[pieces.length - 1];
    if (last && from === last.from && to === last.to) { last.sections.push(i); return; }
    const start = Math.max(from, (last?.to ?? 0) + 1);
    if (start <= to) pieces.push({ sections: [i], from: start, to });
    else if (last) last.sections.push(i);
  });
  return pieces;
}

const holds = (section: TopicSection, ayah: number) => {
  const from = sectionStart(section);
  const to = sectionEnd(section);
  return from !== undefined && to !== undefined && ayah >= from && ayah <= to;
};

export const sectionsHolding = (surah: number, ayah: number): number[] =>
  (surahTopicsOf(surah)?.sections ?? []).flatMap((section, i) => (holds(section, ayah) ? [i] : []));

export const partAt = (section: TopicSection, ayah: number | undefined): number =>
  ayah === undefined ? -1 : (section.parts ?? []).findIndex(part => holds(part, ayah));
