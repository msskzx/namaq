import { useState } from 'react';
import { View } from 'react-native';
import { siyarPlace } from '@shared/readerBooks';
import { namePieces, pageLabel, pageSources, PROPHET_SAYS, sahihPlace, sahihShort, sahihSources, saidBy, virtueReports, type AppPerson, type PersonFact, type VirtueReport } from '@shared/tarajim';
import { namesOf } from '@/components/PersonView';
import { PlaceHead } from '@/components/quran/text/AyahPlace';
import { OtherRoutes, Route } from '@/components/SahihSaying';
import { useLinked } from '@/lib/linksOff';
import { ofName } from '@/lib/tarajim';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { openBookPage, openSahih } from '@/lib/ways';
import { SharedCard, ShareHead } from '@/ui/CardShare';
import OpenButton from '@/ui/OpenButton';
import OpenPart from '@/ui/OpenPart';
import QuoteBar from '@/ui/QuoteBar';
import { CopyTitle } from '@/ui/copySlot';
import SayingBand from '@/ui/SayingBand';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import Tabs from '@/ui/Tabs';

type Shown = { names: readonly string[]; head: React.ReactNode; palette: Palette };

function SahihCard({ report, names, head, palette }: Shown & { report: VirtueReport }) {
  const [picked, setPicked] = useState('0');
  const linked = useLinked();
  const fact = report.versions[Number(picked)];
  const [quote, ...rest] = fact.sahih!;
  const place = sahihPlace(quote);
  const open = () => openSahih(quote.book, quote.n);
  const button = <OpenButton what="الحديث" label={`افتح ${place}`} onPress={open} />;
  const many = report.versions.length > 1;
  const route = <Route quote={quote} names={names} palette={palette} size={18} tone={report.prophet ? palette.amber : undefined} selectable={false} />;
  return (
    <SharedCard palette={palette} pad={0} gap={0} clip lead={many && button} whole={button} shareHead={head} shareLabel={`شارك ${place}`}
      saves={{ kind: quote.book, item: String(quote.n), text: place }} source={sourcesOf(sahihSources(fact))}
      sourceLine={(named, all) => <SourceLine named={named} sources={all} label={pageLabel(fact.refs)} palette={palette} />}
      over={many && <View style={{ paddingHorizontal: PAGE_GUTTER, paddingTop: 12 }}><Tabs fill label="رواية الحديث" options={report.versions.map(({ sahih }, i) => ({ key: String(i), label: sahihShort(sahih![0]) }))} value={picked} onChange={setPicked} palette={palette} /></View>}
      foot={rest.length > 0 && <View style={{ paddingHorizontal: PAGE_GUTTER, paddingBottom: 10 }}><OtherRoutes key={picked} quotes={rest} names={names} palette={palette} /></View>}>
      {many ? null : <PlaceHead pad={PAGE_GUTTER} label={place} open={{ onPress: open, label: `افتح ${place}` }} palette={palette} />}
      <View style={{ paddingVertical: 14, paddingHorizontal: PAGE_GUTTER }}>{linked ? <OpenPart onPress={open} hint={`يفتح ${place}`}>{route}</OpenPart> : route}</View>
    </SharedCard>
  );
}

function BookCard({ fact, prophet, names, head, palette }: Shown & { fact: PersonFact; prophet: boolean }) {
  const linked = useLinked();
  const place = pageLabel(fact.refs);
  const [ref] = fact.refs;
  const open = ref && !ref.work ? () => openBookPage('siyar', siyarPlace(ref.volume, parseInt(ref.page))) : undefined;
  const words = (
    <QuoteBar quoted={prophet} tone={prophet ? palette.amber : undefined} isnad={fact.isnad} pieces={namePieces(fact.text, names)} palette={palette}
      open={linked && open ? { onPress: open, hint: `يفتح ${place}` } : undefined} />
  );
  return (
    <SharedCard palette={palette} pad={0} gap={0} clip whole={open && <OpenButton label={`افتح ${place}`} onPress={open} />} shareHead={head} shareLabel={`شارك ${place}`}
      source={sourcesOf(pageSources(fact.refs, { text: fact.text, by: saidBy(fact) }))} sourceLine={() => null}>
      {place ? <PlaceHead pad={PAGE_GUTTER} label={place} open={open && { onPress: open, label: `افتح ${place}` }} palette={palette} /> : null}
      {prophet ? <SayingBand by={PROPHET_SAYS} tone={palette.amber} palette={palette}>{words}</SayingBand> : <View style={{ paddingVertical: 14, paddingHorizontal: PAGE_GUTTER }}>{words}</View>}
    </SharedCard>
  );
}

export default function VirtueCards({ person, palette }: { person: AppPerson; palette: Palette }) {
  const shown = { names: namesOf(person), head: <><CopyTitle>{`مناقب ${ofName(person)}`}</CopyTitle><ShareHead title={`مناقب ${ofName(person)}`} palette={palette} /></>, palette };
  return virtueReports(person.virtues).map(report => (report.versions[0].sahih
    ? <SahihCard key={report.at} report={report} {...shown} />
    : <BookCard key={report.at} fact={report.versions[0]} prophet={report.prophet} {...shown} />));
}
