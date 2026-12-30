import { Fragment, memo, useMemo, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from 'react';
import OpenButton from '@/ui/OpenButton';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { Bookmark, ChevronDown, ChevronUp, Clapperboard, Columns2, GalleryHorizontal, Rows2, Pause, UnfoldHorizontal, Play, RotateCcw, Send } from 'lucide-react-native';
import type { CardAyah, CardSide, PairCard } from '@shared/quran/compareCards';
import { ayahStarts, isRefrain, type ReadStep } from '@shared/quran/readPlan';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { buzz } from '@/lib/haptics';
import { num } from '@shared/quran/arabicNumber';
import { EARLIER, aroundOf, besideRows, opensBeside, rowSides, runsLabel, savedIdsOf, shownAyat, sideKeys, sideLabel, silentNote, stripNote, surahName, toggleCardSaved, type AroundAyah } from '@/lib/compare';
import { around as aroundSetting, besideLayout, type BranchView } from '@/lib/settings';
import CompareTree from './CompareTree';
import { FoldButton, Gap, PartRule, StartRule } from './StoryParts';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';
import AyahPlace from './quran/text/AyahPlace';
import { COMPARE_CARD, oneText, sideView, writtenLinks, type SideName } from '@shared/quran/compareCardLook';
import { nextSpeed, useReadAlong } from './useReadAlong';
import VideoSheet from './VideoSheet';
import CopyAyat from '@/components/quran/text/CopyAyat';
import { CopyWords, NoCopy } from '@/ui/copySlot';
import { shareCard } from '@/lib/shareImage';
import TreeIcon from './TreeIcon';
import { cardVideoPage } from '@/lib/compareVideo';
import { goTo } from '@/lib/ways';
import { compareMatrixOnly } from '@shared/quran/compareViews';
import IconButton, { StandardButton } from '@/ui/IconButton';
import CardStrip, { StripHalf } from '@/ui/CardStrip';
import { Tap } from '@/ui/Tap';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { PictureRefs } from '@/ui/CardShare';
import { TANASUB_KIND, tanasubLink, tanasubSource } from '@shared/quran/tanasubCards';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useCardCap } from '@/ui/column';
import { CARD_FADE } from '@/ui/Card';
import { CutWindow } from '@/ui/FadeCut';

const DOUBLE_TAP = 280;

type Light = { lit: string | null; reading?: number; onWord?: (link: string) => void; written?: Set<string> };

function ayahTextWords({ ayah, surah, palette, light, plain = false }: { ayah: CardAyah; surah: number; palette: Palette; light?: Light; plain?: boolean }) {
  return [
    ...ayah.words.map((word, i) => {
      const mark = plain ? undefined : ayah.marks?.[i];
      const lit = !!mark?.link && mark.link === light?.lit;
      const reading = light?.reading === i;
      const written = !!mark?.link && !!light?.written?.has(mark.link);
      const link = mark?.link;
      return (
        <AyahWords key={i} place={{ key: `${surah}:${ayah.number}`, word: i }} lit={lit || reading} mark={mark?.kind && { kind: written && mark.kind === 'exact' ? 'written' : mark.kind }} onPress={link && light?.onWord ? () => light.onWord!(link) : undefined}>
          {`${i > 0 ? ' ' : ''}${word}`}
        </AyahWords>
      );
    }),
    <AyahWords key="n" look={{ color: palette.muted }}>{`\u00A0${num(ayah.number)}`}</AyahWords>,
  ];
}

function neighbourWords(ayah: AroundAyah, palette: Palette) {
  return [
    ...ayah.words.map((word, i) => <AyahWords key={i} place={{ key: ayah.key, word: i }} look={{ color: palette.muted }}>{`${i > 0 ? ' ' : ''}${word}`}</AyahWords>),
    <AyahWords key="n" look={{ color: palette.muted }}>{`\u00A0${num(ayah.number)}`}</AyahWords>,
  ];
}

function RunningAyat({ ayat, surah, before, after, palette, light, lane = false }: { ayat: CardAyah[]; surah: number; before?: AroundAyah | null; after?: AroundAyah | null; palette: Palette; light: (ayah: CardAyah) => Light; lane?: boolean }) {
  return (
    <AyahFlow center screen={lane} menu={[...(before ? [before.key] : []), ...ayat.map(ayah => `${surah}:${ayah.number}`), ...(after ? [after.key] : [])]} color={palette.ink}>
      {before && [...neighbourWords(before, palette), ' ']}
      {ayat.map((ayah, i) => [i > 0 ? ' ' : '', ...ayahTextWords({ ayah, surah, palette, light: light(ayah) })])}
      {after && [' ', ...neighbourWords(after, palette)]}
    </AyahFlow>
  );
}

const keysOf = (name: SideName) => name.numbers.map(number => `${name.surah}:${number}`);
const readAt = (name: SideName, side: CardSide, selected: number) =>
  (name.listed ? `${side.surah}:${name.numbers[selected] ?? name.numbers[0]}` : sideKeys(side)[0]);

const lightFor = (lit: string | null, step: ReadStep | undefined, side: number, number: number, onWord: (link: string) => void, written: Set<string>): Light =>
  ({ lit, reading: step && step.side === side && step.ayah === number ? step.word : undefined, onWord, written });

function Studio({ read, palette, record }: { read: ReturnType<typeof useReadAlong>; palette: Palette; record: () => void }) {
  const starts = ayahStarts(read.plan);
  const playing = read.status === 'playing';
  const active = playing || read.status === 'paused';
  const reached = read.status === 'done' ? starts.length : active ? starts.filter(start => start <= read.at).length : 0;
  const label = playing ? 'إيقاف مؤقت' : read.status === 'paused' ? 'متابعة' : read.status === 'done' ? 'إعادة' : 'اقرأ مع التظليل';
  const button = { padding: 8 };
  return (
    <View style={{ gap: 2 }}>
      {starts.length > 1 && <View style={{ flexDirection: 'row', gap: COMPARE_CARD.bar.gap }} accessibilityLabel="تقدّم القراءة">
        {starts.map((start, i) => (
          <Tap key={start} onPress={() => read.play(start)} accessibilityRole="button" accessibilityLabel={`من الآية ${num(i + 1)}`} style={{ flex: 1, height: 22, justifyContent: 'center' }}>
            <View style={{ height: COMPARE_CARD.bar.height, borderRadius: COMPARE_CARD.bar.radius, backgroundColor: i < reached ? palette.green : palette.rule }} />
          </Tap>
        ))}
      </View>}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Tap onPress={nextSpeed} accessibilityRole="button" accessibilityLabel={`السرعة ${read.speed}×`} style={[button, { minWidth: 44, alignItems: 'center' }]}>
          <Text style={{ color: palette.muted, fontSize: 15 }}>{read.speed}×</Text>
        </Tap>
        <IconButton name={playing ? 'أوقف' : 'شغّل'} Icon={playing ? Pause : Play} label={label} onPress={() => (playing ? read.pause() : read.play())} on={active} />
        <IconButton name="أعِد" Icon={RotateCcw} label="إعادة ضبط" onPress={read.reset} />
        <IconButton name="فيديو" Icon={Send} label="شارك كفيديو" onPress={record} />
        <View style={{ flex: 1 }} />
        <StandardButton kind="close" label="إغلاق التحريك" onPress={read.close} />
      </View>
    </View>
  );
}

function CompareCard({ card, palette, onPageVideo, onOpen, fold, aside, tools: withTools = true, capped = false, frameless = false }: { card: PairCard; palette: Palette; onPageVideo?: () => void;
  onOpen?: () => void;
  fold?: { open: boolean; onToggle: () => void };
  aside?: React.ReactNode;
  tools?: boolean;
  capped?: boolean;
  frameless?: boolean }) {
  const cap = useCardCap();
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const saved = savedIdsOf(card, bookmarks).length > 0;
  const read = useReadAlong(card);
  const step = read.step;
  const [video, setVideo] = useState<((font: string) => string) | null>(null);
  const record = () => { read.reset(); setVideo(() => cardVideoPage(card, read.plan, read.speed, palette)); };
  const [tapped, setTapped] = useState<string | null>(null);
  const [picked, setPicked] = useState(0);
  const lit = step ? step.link ?? null : tapped;
  const selected = step?.option ?? picked;
  const onWord = (link: string) => { if (!step) setTapped(current => (current === link ? null : link)); };
  const [view, setView] = useState<BranchView>('matrix');
  const one = useMemo(() => oneText(card), [card]);
  const matrixOnly = compareMatrixOnly(card) || !!one;
  const tree = view === 'tree' && !read.studio && !matrixOnly;
  const sides = shownAyat(card, selected);
  const [beside, setBeside] = useState(() => besideLayout.get() || opensBeside(sides));
  const [aroundOn, setAround] = useState(aroundSetting.get);
  const around = aroundOn ? aroundOf(sides) : undefined;
  const written = useMemo(() => writtenLinks(card, selected), [card, selected]);
  const parts = card.many ? undefined : card.sides[0].rows;
  const [closed, setFolded] = useState<number[]>([]);
  const folded = read.studio ? [] : closed;
  const toggle = (row: number) => setFolded(current => (current.includes(row) ? current.filter(other => other !== row) : [...current, row]));
  const partName = (cardSide: CardSide, row: number) => `${surahName(cardSide.surah)} ${runsLabel(cardSide.rows![row])}`.trim();

  const inner = { paddingHorizontal: COMPARE_CARD.padding, paddingVertical: 8 };
  const lastTap = useRef(0);
  const tap = () => {
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP) {
      lastTap.current = 0;
      if (!saved) toggleCardSaved(card);
      buzz();
    } else lastTap.current = now;
  };

  const place = (i: 0 | 1, still: boolean, end?: ReactNode) => {
    const { name } = sideView(card, i, selected, []);
    return <AyahPlace keys={keysOf(name)} at={readAt(name, sides[i], selected)} read={still ? 'none' : 'tap'} pad={10} aside={end} style={{ flex: 1 }} palette={palette} />;
  };
  const halves = (still: boolean, end?: ReactNode) => <View style={{ flexDirection: 'row', gap: 2 }}>{place(0, still)}{place(1, still, end)}</View>;
  const backs = ([0, 1] as const).map(i => (sideView(card, i, selected, []).back ? EARLIER : undefined));
  const refrain = card.many && isRefrain(card.many.options) ? card.many.side : undefined;
  const band = (side: CardSide, i: 0 | 1, still: boolean, more: { note?: string; tool?: ReactNode; style?: { flex: number } } = {}) => (
    <AyahPlace keys={refrain === i ? keysOf(sideView(card, i, selected, []).name) : sideKeys(side)} at={sideKeys(side)[0]} read={still ? 'none' : 'tap'} pad={COMPARE_CARD.padding} palette={palette} {...more} />
  );

  const rowsBody = (still: boolean) => {
    const lane = (cardSide: CardSide, i: 0 | 1, wide = false) => {
      const stretches = cardSide.ayat.reduce<CardAyah[][]>((all, ayah) => {
        const last = all[all.length - 1];
        if (last && ayah.number === last[last.length - 1].number + 1) last.push(ayah); else all.push([ayah]);
        return all;
      }, []);
      return stretches.map((stretch, k) => (
        <View key={k}>
          {k > 0 && <Gap label={runsLabel(stretch.map(ayah => ayah.number))} palette={palette} />}
          <RunningAyat lane={!wide} ayat={stretch} surah={cardSide.surah} before={parts || k > 0 ? undefined : around?.before[i]} after={parts || k < stretches.length - 1 ? undefined : around?.after[i]} palette={palette}
            light={ayah => lightFor(lit, step, i, ayah.number, onWord, written)} />
        </View>
      ));
    };
    const lanes = beside && !(still && parts);
    const same = card.sides[0].surah === card.sides[1].surah;
    const twoLanes = (render: (i: 0 | 1) => ReactNode) => (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1, gap: 4, paddingBottom: COMPARE_CARD.gap }}>{render(0)}</View>
        {same ? <View style={{ width: 1, overflow: 'hidden' }}><View style={{ flex: 1, width: 3, borderWidth: 1, borderColor: palette.rule, borderStyle: 'dashed' }} /></View>
          : <View style={{ width: 1, backgroundColor: palette.rule }} />}
        <View style={{ flex: 1, gap: 4, paddingBottom: COMPARE_CARD.gap }}>{render(1)}</View>
      </View>
    );
    if (!lanes) {
      const text = (side: CardSide, i: 0 | 1) => <View style={{ paddingHorizontal: COMPARE_CARD.padding, paddingVertical: 8, gap: COMPARE_CARD.gap }}>{card.many?.side === i && pickers}{lane(side, i, true)}</View>;
      const rows = besideRows(sides);
      return rows.map((row, r) => {
        const shut = !!parts && folded.includes(r);
        const told = 'alone' in row ? [{ side: row.alone, i: row.side }] : ([0, 1] as const).map(i => ({ side: row.lanes[i], i }));
        const tool = parts && !still && <FoldButton iconLast folded={shut} name={told.map(({ side }) => sideLabel(side)).join('، ')} onToggle={() => toggle(r)} />;
        return (
          <View key={r} style={{ borderTopWidth: r > 0 ? 1 : 0, borderTopColor: palette.rule, ...(shut ? { flexDirection: 'row', gap: 2 } : {}) }}>
            {told.map(({ side, i }, k) => shut
              ? <Fragment key={i}>{band(side, i, true, { note: stripNote(rows, r, i, !!backs[i]), style: { flex: 1 }, tool: k === told.length - 1 && tool })}</Fragment>
              : <Fragment key={i}>{band(side, i, still, { note: stripNote(rows, r, i, !!backs[i]), tool: k === 0 && tool })}{text(side, i)}</Fragment>)}
          </View>
        );
      });
    }
    return <>
      {halves(still)}
      <View style={inner}>
      {pickers}
      {backs.some(Boolean) && <View style={{ flexDirection: 'row', gap: 9 }}>
        {backs.map((back, i) => <Text key={i} style={{ flex: 1, color: palette.muted, fontSize: COMPARE_CARD.noteSize, textAlign: 'center' }}>{back}</Text>)}
      </View>}
      {besideRows(sides).map((row, r) => {
        const shut = folded.includes(r);
        const rule = (i: 0 | 1) => parts && <StartRule label={runsLabel(card.sides[i].rows![r])} name={partName(card.sides[i], r)} folded={shut} onToggle={still ? undefined : () => toggle(r)} palette={palette} />;
        return <View key={r}>{twoLanes(i => ('alone' in row
          ? i === row.side && <>{rule(i)}{!shut && lane(row.alone, i)}</>
          : <>{rule(i)}{!shut && lane(row.lanes[i], i)}</>))}</View>;
      })}
      </View>
    </>;
  };

  const pickers = card.many && !isRefrain(card.many.options) && (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 6, rowGap: 8 }}>
      {card.many.options.map((item, row) => (
        <Tap key={item.id} onPress={() => setPicked(row)} accessibilityRole="button" accessibilityState={{ selected: row === selected }}
          accessibilityLabel={`${surahName(card.sides[card.many!.side].surah)} ${num(item.ayah.number)}`}
          style={{ minWidth: 44, minHeight: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: row === selected ? palette.accent : palette.rule, paddingHorizontal: 8 }}>
          <Text style={{ color: row === selected ? palette.ink : palette.muted, fontSize: 14 }}>{num(item.ayah.number)}</Text>
        </Tap>
      ))}
    </View>
  );

  const oneBody = (still: boolean) => one && <>
    <AyahPlace keys={one.flatMap(keysOf)} at={readAt(one[0], card.sides[0], 0)} read={still ? 'none' : 'tap'} pad={COMPARE_CARD.padding} palette={palette} />
    <View style={inner}>
      <RunningAyat ayat={sides[0].ayat} surah={sides[0].surah} before={around?.before[0]} after={around?.after[0]} palette={palette} light={() => ({ lit: null })} />
    </View>
  </>;
  const treeBody = (still: boolean) => <>
    {halves(still)}
    <View style={{ ...inner, gap: COMPARE_CARD.gap }}>
      {pickers}
      {parts ? rowSides(sides).map((row, r) => (
        <View key={r} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {sides.map((cardSide, i) => (
              <View key={i} style={{ flex: 1 }}>
                <PartRule label={folded.includes(r) && row[i].ayat.length ? runsLabel(cardSide.rows![r]) : undefined} folded={folded.includes(r)} onToggle={() => toggle(r)} name={partName(cardSide, r)} palette={palette} />
              </View>
            ))}
          </View>
          {!folded.includes(r) && <CompareTree sides={row} palette={palette} empty={[silentNote(row[0].surah), silentNote(row[1].surah)]} />}
        </View>
      )) : <CompareTree sides={sides} palette={palette} around={around} />}
    </View>
  </>;
  const bodyOf = (still: boolean) => (one ? oneBody(still) : tree ? treeBody(still) : rowsBody(still));
  const cardFrame = { backgroundColor: palette.card, borderWidth: COMPARE_CARD.border, borderColor: frameless ? palette.card : palette.rule, borderRadius: COMPARE_CARD.radius, overflow: 'hidden' as const };
  const link = card.book ? tanasubLink(card.book) : undefined;
  const sources = useMemo(() => (link ? sourcesOf([tanasubSource(link)]) : []), [link]);
  const quote = link && <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 31, textAlign: 'right', writingDirection: 'rtl', borderTopWidth: tree ? 0 : 1, borderTopColor: palette.rule, paddingTop: 6, marginHorizontal: COMPARE_CARD.padding, marginBottom: COMPARE_CARD.padding }}>«{link.text}»</Text>;
  const share = () => shareCard({ palette, content: width => <View style={{ width, gap: 6 }}><NoCopy><View style={{ ...cardFrame, borderColor: palette.card }}>{bodyOf(true)}{quote}</View></NoCopy>
    {sides.map((side, i) => <CopyAyat key={i} keys={sideKeys(side)} />)}{link ? <CopyWords>{link.text}</CopyWords> : null}
    <PictureRefs sources={sources} palette={palette} /></View>, onVideo: record, onPageVideo });
  const saveButton = <IconButton name={saved ? 'محفوظة' : 'احفظ'} Icon={Bookmark} label={saved ? 'إزالة من المحفوظة' : 'حفظ'} onPress={() => toggleCardSaved(card)} on={saved} fill />;
  const tools: { key: string; Icon: ComponentProps<typeof StripHalf>['Icon']; name: string; label: string; on: boolean; onPress: () => void }[] = [
    ...(matrixOnly ? [] : [{ key: 'view', Icon: view === 'tree' ? GalleryHorizontal : TreeIcon, name: view === 'tree' ? 'المصفوفة' : 'الشجرة', label: view === 'tree' ? 'عرض المصفوفة' : 'عرض الشجرة', on: false,
      onPress: () => setView(view === 'tree' ? 'matrix' : 'tree') }]),
    ...(tree || one ? [] : [{ key: 'beside', Icon: beside ? Rows2 : Columns2, name: beside ? 'تحت بعض' : 'متجاورتان', label: beside ? 'السورتان بعضهما تحت بعض' : 'السورتان جنبًا إلى جنب', on: false, onPress: () => setBeside(!beside) }]),
    ...(parts ? [] : [{ key: 'around', Icon: UnfoldHorizontal, name: 'ما حولها', label: 'الآيات المحيطة', on: aroundOn, onPress: () => setAround(!aroundOn) }]),
    ...(one ? [] : [{ key: 'studio', Icon: Clapperboard, name: 'التحريك', label: 'التحريك، القراءة', on: false, onPress: read.open }]),
  ];
  const chevron = <View style={{ justifyContent: 'center', paddingEnd: COMPARE_CARD.padding }}><ChevronDown size={18} color={palette.muted} /></View>;
  if (fold && !fold.open) return (
    <Tap onPress={fold.onToggle} accessibilityRole="button" accessibilityState={{ expanded: false }} accessibilityLabel={`افتح مقارنة ${sideLabel(card.sides[0])} و${sideLabel(card.sides[1])}`} style={({ pressed }) => [cardFrame, { opacity: pressed ? 0.6 : 1 }]}>
      {one ? <AyahPlace keys={one.flatMap(keysOf)} read="none" pad={COMPARE_CARD.padding} aside={chevron} palette={palette} /> : halves(true, chevron)}
    </Tap>
  );
  return (
    <View style={{ gap: 4 }}>
      {link && <Text style={{ color: palette.amber, fontSize: 14, textAlign: 'right', paddingHorizontal: 6 }}>{TANASUB_KIND}</Text>}
      <View style={cardFrame}>
        <Tap onPress={tap} accessibilityHint="انقر مرتين للحفظ">
          {capped && !read.studio
            ? <CutWindow most={cap} fade={CARD_FADE} palette={palette}>{bodyOf(false)}</CutWindow>
            : bodyOf(false)}
          {quote}
        </Tap>
        {!read.studio && withTools && (
          <CardStrip label="أدوات البطاقة">
            {tools.map(tool => <StripHalf key={tool.key} Icon={tool.Icon} name={tool.name} label={tool.label} on={tool.on}
              color={palette.ink} onColor={palette.accent} onPress={tool.onPress} />)}
          </CardStrip>
        )}
      </View>
      {read.studio ? <Studio read={read} palette={palette} record={record} /> : (
        <View style={{ flexDirection: 'row', justifyContent: 'flex-start', flexWrap: 'wrap' }}>
          {onOpen && <OpenButton label="افتحها في المقارنة" onPress={onOpen} />}
          {saveButton}
          <IconButton name="شارك" Icon={Send} label="شارك" onPress={() => share()} />
          {card.group && withTools && <IconButton name="المتشابهات" Icon={FEATURE_ICON.trees} label="افتح في متشابهات القرآن" onPress={() => goTo({ pathname: '/branches', params: { tree: card.group } })} />}
          {fold && <><View style={{ flex: 1 }} /><IconButton name="اطوِ" Icon={ChevronUp} label="اطوِ البطاقة" onPress={fold.onToggle} expanded /></>}
          {aside ? <><View style={{ flex: 1 }} />{aside}</> : null}
        </View>
      )}
      {!onOpen && <SourceLine named={sources} sources={sources} palette={palette} />}
      <VideoSheet page={video} onClose={() => setVideo(null)} palette={palette} />
    </View>
  );
}

export default memo(CompareCard);
