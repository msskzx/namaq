import type { SceneHadithLink, SceneLink } from '@shared/scenes/links';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { sahihName } from '@shared/sahih';
import { FEATURE_ICON } from '@/components/featureIcons';
import { fortyCollection } from '@/lib/hadith';
import { findPerson, personName } from '@/lib/tarajim';
import { fortyWay, openAyahPage, openPerson, openSahih, openWay } from '@/lib/ways';
import IconButton from '@/ui/IconButton';

function hadithWay(link: SceneHadithLink) {
  const { book, n } = link;
  if (book !== 'tirmidhi') return { label: sahihName(fortyCollection().books[book], n, num), open: () => openSahih(book, n) };
  const entry = fortyCollection().entries.find(({ records }) => records.some(record => record.book === book && record.number === n));
  return entry && { label: entry.heading, open: () => openWay(fortyWay(entry.n)) };
}

export default function SceneWay({ links }: { links: SceneLink[] }) {
  const ayah = links.flatMap(link => ('ayah' in link ? [link.ayah] : []))[0];
  const hadith = links.flatMap(link => ('book' in link ? [hadithWay(link) ?? []].flat() : []))[0];
  const person = links.flatMap(link => ('person' in link ? [findPerson(link.person) ?? []].flat() : []))[0];
  const [surah, number] = (ayah ?? '').split(':').map(Number);
  return <>
    {ayah ? <IconButton name="الآية" Icon={FEATURE_ICON.ayat} label={`افتح صفحة ${surahName(surah)} ${num(number)}`} role="link" onPress={() => openAyahPage(ayah)} /> : null}
    {hadith ? <IconButton name="الحديث" Icon={FEATURE_ICON.hadith} label={`افتح ${hadith.label}`} role="link" onPress={hadith.open} /> : null}
    {person ? <IconButton name="الترجمة" Icon={FEATURE_ICON.person} label={`افتح صفحة ${personName(person)}`} role="link" onPress={() => openPerson(person.slug)} /> : null}
  </>;
}
