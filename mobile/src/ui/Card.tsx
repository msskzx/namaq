import { useContext, useId, useMemo, useRef, useState, type ComponentRef } from 'react';
import { View, type AccessibilityRole, type GestureResponderEvent, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useCardCap } from '@/ui/column';
import { type Palette } from '@/lib/theme';
import { cardLook } from '@/ui/cardLook';
import { Tap } from '@/ui/Tap';
import MoreMenu, { type MoreItem } from '@/ui/MoreMenu';
import { SourceSlotContext, type Source } from '@/ui/sourceSlot';
import SourceLine from '@/ui/SourceLine';
import Reference from '@/ui/Reference';
import { CutWindow } from '@/ui/FadeCut';
import { InCardRow, InsideCard, OpenCards, OuterCardContext, RowSlot, SharedPicture, type OuterCard, type Slot } from '@/ui/cardContext';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useLiftInto } from '@/lib/hooks/useLiftInto';
import { useLinked } from '@/lib/linksOff';

export { OutsideCard, useCardRow, useInsideCard } from '@/ui/cardContext';

export function UnderCard({ children }: { children: React.ReactNode }) {
  const slot = useContext(RowSlot);
  useLiftInto<React.ReactNode>(slot, children);
  return slot ? null : <>{children}</>;
}

function useLifted() {
  const [lifted, setLifted] = useState<[string, React.ReactNode][]>([]);
  const slot = useMemo<Slot>(() => ({ set: (id, node) => setLifted(now => keyed(now, id, node)) }), []);
  return [lifted, slot] as const;
}

export const CARD_FADE = 72;

export type Uncapped = 'home' | 'task' | 'short' | 'opened' | 'later';

export type CardEnd =
  | { uncapped: Uncapped; lead?: React.ReactNode; whole?: React.ReactNode; bare?: false }
  | { uncapped?: Uncapped; lead: React.ReactNode; whole?: React.ReactNode; bare?: false }
  | { uncapped?: Uncapped; lead?: React.ReactNode; whole: React.ReactNode; bare?: false }
  | { uncapped?: undefined; lead?: React.ReactNode; whole?: React.ReactNode; bare: true };

export function CardWithRow({ lead, row, menu, uncapped, whole: cut, source, sourceLine, over, foot, under, bare = false, children, ...card }: Omit<React.ComponentProps<typeof Card>, 'children' | 'uncapped'> & CardEnd & {
  row?: React.ReactNode;
  menu?: MoreItem[];
  source?: Source[];
  sourceLine?: (named: Source[], all: Source[]) => React.ReactNode;
  over?: React.ReactNode;
  foot?: React.ReactNode;
  under?: React.ReactNode;
  children: React.ReactNode }) {
  const [lifted, slot] = useLifted();
  const [handed, setHanded] = useState<[string, Source[]][]>([]);
  const sourceSlot = useMemo(() => ({ set: (id: string, given: Source[] | null) => setHanded(now => keyed(now, id, given)) }), []);
  const inner = handed.flatMap(([, given]) => given);
  const own = source ?? [];
  const [overTall, setOverTall] = useState(0);
  const most = useCardCap() - (over ? overTall + (card.gap ?? 0) : 0);
  const [tall, setTall] = useState(0);
  const linked = useLinked();
  const cuts = linked && !uncapped && (!!lead || !!cut);
  const capped = cuts && tall > most + 1;
  const { palette } = card;
  const inside = useContext(InsideCard);
  const buttonRow = (handedUp: [string, React.ReactNode][], more?: MoreItem[], first: React.ReactNode = lead) => (first || row || handedUp.length > 0 || !!more?.length) && (<>
    <InCardRow.Provider value>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
        {first}{handedUp.map(([id, node]) => <View key={id} style={{ flexDirection: 'row', alignItems: 'center' }}>{node}</View>)}{row}
        {more?.length ? <><View style={{ flex: 1 }} /><MoreMenu items={more} /></> : null}
      </View>
    </InCardRow.Provider>
  </>);
  const named = own.length ? own : inner;
  if (inside) return <>{children}{(lead || row) && <UnderCard>{lead}{row}</UnderCard>}<Reference sources={own} palette={palette} /></>;
  const sources = own.length + inner.length > 0 && (sourceLine ? sourceLine(named, [...own, ...inner]) : <SourceLine named={named} sources={[...own, ...inner]} palette={palette} />);
  return (
    <View style={{ gap: 4 }}>
      <SourceSlotContext.Provider value={sourceSlot}>
        <RowSlot.Provider value={slot}>
          {bare ? children : <Card testID="feed-card" uncapped={uncapped} {...card}>
            {over ? <View onLayout={event => setOverTall(event.nativeEvent.layout.height)}>{over}</View> : null}
            {cuts ? (
              <CutWindow most={most} fade={CARD_FADE} palette={palette} gap={card.gap} onTall={setTall}>{children}</CutWindow>
            ) : children}
            {foot}
          </Card>}
        </RowSlot.Provider>
      </SourceSlotContext.Provider>
      {buttonRow(lifted, menu, capped && !lead ? cut : lead)}
      {sources}
      {under && <View style={{ marginTop: 8 }}>{under}</View>}
    </View>
  );
}

function keyed<T>(now: [string, T][], id: string, value: T | null): [string, T][] {
  const rest = now.filter(([at]) => at !== id);
  if (value === null) return rest.length === now.length ? now : rest;
  const at = now.findIndex(([key]) => key === id);
  return at < 0 ? [...now, [id, value]] : now.map(entry => (entry[0] === id ? [id, value] : entry));
}

export const CARD_PAD = 14;

export default function Card({ palette, pad = CARD_PAD, gap, spine = false, picked = false, dashed = false, outline, faded = false, clip = false, node = false, tile = false, bleed = false, frameless = false, style, children, testID, uncapped,
  onPress, onLongPress, onLayout, ref, accessibilityRole, accessibilityLabel, accessibilityHint, accessibilityState }: {
  palette: Palette;
  pad?: number | [number, number];
  picked?: boolean;
  gap?: number;
  spine?: boolean;
  dashed?: boolean;
  outline?: string;
  faded?: boolean;
  clip?: boolean;
  node?: boolean;
  tile?: boolean;
  bleed?: boolean;
  frameless?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  testID?: string;
  uncapped?: Uncapped;
  onPress?: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  ref?: React.ComponentProps<typeof View>['ref'];
  accessibilityRole?: AccessibilityRole;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean; expanded?: boolean };
}) {
  const id = useId();
  const inside = useContext(InsideCard);
  const outer = useContext(OuterCardContext);
  const own = useRef<ComponentRef<typeof View>>(null);
  const [laidOut, setLaidOut] = useState(0);
  const [atTop, setAtTop] = useState(false);
  const nested = inside && !node;
  const open = useContext(OpenCards) && !tile && !node;
  const shared = useContext(SharedPicture) && !node;
  const measure = () => {
    if (!nested || !outer?.node.current || !own.current) return;
    own.current.measureLayout(outer.node.current, (_x, y) => setAtTop(y <= outer.contentTop + 0.5), () => {});
  };
  useOnChange([outer?.laidOut], measure);
  const padTop = typeof pad === 'number' ? pad : pad[0];
  const context = useMemo<OuterCard | null>(() => (nested ? outer : { node: own, contentTop: 1 + padTop, laidOut }), [nested, outer, padTop, laidOut]);
  const laid = (event: LayoutChangeEvent) => {
    if (nested) measure();
    else setLaidOut(count => count + 1);
    onLayout?.(event);
  };
  const look = cardLook(palette, { nested, bleed, frameless, shared, open, atTop, pad, gap, spine, picked, dashed, outline, faded, clip });
  const a11y = { accessibilityRole, accessibilityLabel, accessibilityHint, accessibilityState, onLayout: laid, testID: testID ?? (nested ? 'inner-card' : 'card'), id: uncapped && `${uncapped}-${id}` };
  const both = (view: ComponentRef<typeof View> | null) => {
    own.current = view;
    if (typeof ref === 'function') ref(view);
    else if (ref) ref.current = view;
  };
  const inner = <InsideCard.Provider value><OuterCardContext.Provider value={context}>{children}</OuterCardContext.Provider></InsideCard.Provider>;
  if (!onPress && !onLongPress) return <View ref={both} {...a11y} style={[look, style]}>{inner}</View>;
  return (
    <Tap ref={both} {...a11y} accessibilityRole={accessibilityRole ?? 'button'} onPress={onPress} onLongPress={onLongPress}
      style={({ pressed }) => [look, style, { opacity: pressed ? 0.75 : 1 }]}>
      {inner}
    </Tap>
  );
}
