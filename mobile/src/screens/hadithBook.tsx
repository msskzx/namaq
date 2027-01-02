import { NAWAWI } from '@/lib/nawawi';
import { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { num } from '@shared/quran/arabicNumber';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openBab, openKitab } from '@/lib/ways';
import { fortyCollection } from '@/lib/hadith';
import { sahihIndex, isSahihSlug } from '@/lib/sahih';
import { SahihKitabList, SahihShape } from '@/components/Sahih';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import Button from '@/ui/Button';
import { ReportCard } from '@/components/ReportCard';
import { useMoreOnScroll } from '@/lib/hooks/useMoreOnScroll';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { fortyFound, isTypedNumber, kitabsHolding, reportsInBook } from '@/lib/hadithSearch';
import { useTextSearch } from '@/lib/hooks/useSearch';
import { FortyList } from '@/components/FortyCard';
import { GuideDot } from '@/components/HubGuide';
import { SECTION_LINE } from '@/lib/sectionLines';

export default function HadithBookScreen() {
  const bottom = useTabBarSpace();
  const { book: slug = '' } = useLocalSearchParams<{ book?: string }>();
  const sahih = isSahihSlug(slug) ? sahihIndex(slug) : undefined;
  const art = sahih?.slug ?? 'forty';
  const { palette, onScroll, atHead } = usePicturePage(art);
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const [query, setQuery] = useState('');
  const [, setSeen] = useState(0);
  useFocusEffect(useCallback(() => { setSeen(was => was + 1); }, []));
  const [texts, setTexts] = useState(false);
  useAdjustOn([slug, query.trim() === ''], () => setTexts(false));
  const search = useCallback(async (typed: string) => {
    if (!isSahihSlug(slug)) return { forty: await fortyFound(typed) };
    if (texts || isTypedNumber(typed)) return { reports: await reportsInBook(slug, typed) };
    return { kitabs: await kitabsHolding(slug, typed) };
  }, [slug, texts]);
  const { query: typed, found: searched } = useTextSearch(query, search);
  const reports = searched?.reports;
  const more = useMoreOnScroll(reports?.length ?? 0, typed);
  const found = searched?.kitabs;
  const forty = searched?.forty ?? fortyCollection().entries;
  const title = sahih?.title ?? fortyCollection().books.nawawi.title;
  return (
    <PicturePage palette={palette} atHead={atHead}>
      {sahih
        ? <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: texts ? `ابحث في نصوص ${sahih.title}` : 'ابحث في العناوين أو برقم الحديث', label: `ابحث في ${sahih.title}` }} />
        : <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الأربعين النووية', label: 'ابحث في الأربعين النووية' }} />}
      <ScrollView onLayout={more.onLayout} onContentSizeChange={more.onContentSizeChange} onScroll={event => { onScroll(event); more.onScroll(event); }} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 12 }}>
        <PageHead art={art} title={title} line={SECTION_LINE[art]} sub={sahih ? `${sahih.author} (ت\u00a0${num(sahih.died)}هـ)` : NAWAWI} palette={palette} />
        {sahih ? <>
          {searched && !isTypedNumber(typed) && <Button label={texts ? 'ابحث في عناوين الكتب والأبواب' : 'ابحث في نصوص الأحاديث'} onPress={() => setTexts(!texts)} />}
          {reports && !reports.length && <Empty text={isTypedNumber(typed) ? `ليس في ${title} حديث بهذا الرقم.` : 'لا حديث فيه هذه الكلمات'} palette={palette} />}
          {reports?.slice(0, more.shown).map(hit => <ReportCard key={hit.n} hit={hit} query={typed} palette={palette} />)}
          {!searched && <>
            <Card palette={palette}><SahihShape book={sahih} onOpenKitab={kitab => openKitab(sahih.slug, kitab)} palette={palette} /></Card>
            {sahih.headingsBy === 'nawawi' && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>تراجم الأبواب من وضع النووي، كما في طبعة عبد الباقي.</Text>}
          </>}
          {found && !found.size && <Empty text="لا كتاب ولا باب فيه هذه الكلمات" palette={palette} />}
          {!reports && <SahihKitabList book={sahih} found={found} here onOpen={kitab => openKitab(sahih.slug, kitab)} onOpenBab={(kitab, bab) => openBab(sahih.slug, kitab, bab)} palette={palette}
            source={[{ line: sahih.title, quotes: [{ text: `${sahih.title}، ${sahih.edition}` }], links: [{ label: 'الكتاب في المكتبة الشاملة', url: `https://shamela.ws/book/${sahih.shamela}` }] }]} />}
        </> : forty.length ? <FortyList ruled point={<GuideDot step="short" at="head" />} entries={forty} palette={palette} onOpen={n => goTo({ pathname: '/hadith-forty', params: { n: String(n) } })} /> : <Empty text="لا حديث فيه هذه الكلمات" palette={palette} />}
      </ScrollView>
    </PicturePage>
  );
}
