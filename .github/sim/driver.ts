import { Component, type ReactNode } from 'react';
import { Dimensions, Platform } from 'react-native';
type Fiber = { tag: number; memoizedProps: any; stateNode: any; child: Fiber | null; sibling: Fiber | null; return: Fiber | null };
const g = globalThis as any;
export class Spy extends Component<{ children?: ReactNode }> {
  componentDidMount() { g.__spy = this; }
  render() { return this.props.children; }
}
const root = () => { let at = g.__spy?._reactInternals; while (at?.return) at = at.return; return at?.stateNode?.current as Fiber | undefined; };
const HOST = 'http://localhost:9000';
const walk = (visit: (fiber: Fiber) => void) => {
  const top = root(), stack: Fiber[] = top ? [top] : [];
  while (stack.length) {
    const at = stack.pop()!;
    visit(at);
    if (at.sibling) stack.push(at.sibling);
    if (at.child && !(at.memoizedProps?.style?.display === 'none' || at.memoizedProps?.mode === 'hidden')) stack.push(at.child);
  }
};
const text = (value: any): string => (typeof value === 'string' || typeof value === 'number' ? String(value) : Array.isArray(value) ? value.map(text).join('') : value?.props ? text(value.props.children) : '');
const bare = (value: string) => value.replace(/[\u064b-\u0652\u0670\u06d6-\u06ed]/g, '').replace(/\s+/g, ' ').trim();
const named = (props: any) => bare(props?.accessibilityLabel || text(props?.children) || props?.label || '');
const tappable = (kind: string) => { const list: { name: string; press: any }[] = []; walk(f => { const does = f.memoizedProps?.[kind]; if (typeof does === 'function') { const name = named(f.memoizedProps); if (name) list.push({ name, press: does }); } }); return list; };
const press = (label: string, kind = 'onPress') => {
  const all = tappable(kind), want = bare(label);
  const found = all.filter(each => each.name === want).pop() ?? all.filter(each => each.name.startsWith(want)).pop();
  if (!found) return `no «${label}»`;
  found.press({ nativeEvent: { pageX: 200, pageY: 400, locationX: 20, locationY: 20 }, stopPropagation() {}, preventDefault() {}, currentTarget: null });
  return 'ok';
};
const cut = async () => {
  const width = Dimensions.get('window').width, out: string[] = [], waits: Promise<void>[] = [];
  walk(f => {
    if (f.tag !== 5) return;
    const name = bare(f.memoizedProps?.accessibilityLabel ?? f.memoizedProps?.testID ?? '');
    if (!name) return;
    const seen = (x: number, y: number, w: number) => { if (w > 0 && ((x < -1 && x + w > 1) || (x < width - 1 && x + w > width + 1))) out.push(`${name.slice(0, 60)} ${Math.round(x)}+${Math.round(w)}`); };
    if (Platform.OS === 'web') { const b = f.stateNode?.getBoundingClientRect?.(); if (b) seen(b.x, b.y, b.width); }
    else if (f.stateNode?.node) waits.push(new Promise(done => { setTimeout(done, 400); g.nativeFabricUIManager.measureInWindow(f.stateNode.node, (x: number, y: number, w: number) => { seen(x, y, w); done(); }); }));
  });
  await Promise.all(waits);
  return [...new Set(out)];
};
const run = async (op: string, arg: string): Promise<unknown> => {
  if (op === 'go') { const { router } = require('expo-router'); if (router.canDismiss()) router.dismissAll(); router.navigate(arg); return 'ok'; }
  if (op === 'press') return press(arg);
  if (op === 'hold') return press(arg, 'onLongPress');
  if (op === 'listen') { require('@/lib/listen').listen(arg); return 'ok'; }
  if (op === 'close') { for (const label of ['إغلاق', 'إلغاء']) if (press(label) === 'ok') return 'ok'; return 'nothing open'; }
  if (op === 'labels') return [...new Set(tappable('onPress').map(each => each.name))].slice(-60);
  if (op === 'cut') return cut();
  if (op === 'has') { const want = bare(arg); return tappable('onPress').some(each => each.name.startsWith(want)) ? 'ok' : `not yet «${arg}»`; }
  if (op === 'on') { let found = false; const want = bare(arg); walk(f => { if (f.tag === 5 || f.tag === 6 || f.memoizedProps?.children) { if (bare(text(f.memoizedProps?.children) || '').includes(want)) found = true; } }); return found ? 'ok' : `not on screen «${arg}»`; }
  if (op === 'audio') { const l = require('@/lib/listen').readListening(), files = require('@/lib/listenFiles'); return l && { key: l.key, playing: l.playing, loading: l.loading, failed: l.failed, local: files.localAyah(l.reciter, l.key) ?? null }; }
  if (op === 'type' || op === 'focus') { let done = false; const kind = op === 'type' ? 'onChangeText' : 'onFocus'; walk(f => { if (!done && f.memoizedProps?.accessibilityLabel === 'ابحث في الصحيحين' && typeof f.memoizedProps?.[kind] === 'function') { f.memoizedProps[kind](op === 'type' ? arg : {}); done = true; } }); return done ? 'ok' : 'no field'; }
  if (op === 'clock') { if (!g.__move) return 'no move'; g.__move.clock.set(Number(arg)); return 'ok'; }
  if (op === 'land') { g.__move?.land(); return 'ok'; }
  if (op === 'scale') { const { PixelRatio } = require('react-native'); return { font: PixelRatio.getFontScale(), window: Dimensions.get('window') }; }
  if (op === 'stop') { require('@/lib/listen').stopListening(); return 'ok'; }
  if (op === 'packs') { const files = require('@/lib/listenFiles'); return { packs: files.packsOf(Number(arg)).map((p: any) => `${p.label} ${p.keys.length}`), bytes: files.bytesOf(Number(arg)) }; }
  if (op === 'book') return require('@/lib/books').bookState(arg);
  if (op === 'errors') return require('@shared/errors').recentErrors();
  if (op === 'place') return require('@/lib/settings').prayerPlace.get();
  if (op === 'alerts') { const all = await require('expo-notifications').getAllScheduledNotificationsAsync(); return { count: all.length, first: all.slice(0, 8).map((n: any) => [n.content.title, n.content.body, JSON.stringify(n.trigger)]) }; }
  if (op === 'openWords') {
    const want = bare(arg); let hit: Fiber | null = null;
    walk(f => { const passage = f.memoizedProps?.passage; if (!hit && ((passage && bare(JSON.stringify(passage)).includes(want)) || (typeof f.memoizedProps?.children === 'string' && bare(f.memoizedProps.children).includes(want)))) hit = f; });
    for (let at = hit as Fiber | null; at; at = at.return) if (typeof at.memoizedProps?.onPress === 'function') { at.memoizedProps.onPress({ nativeEvent: {}, stopPropagation() {}, preventDefault() {} }); return 'ok'; }
    return `no words «${arg}»`;
  }
  return 'unknown';
};
const loop = async () => {
  let said: unknown = null;
  for (;;) {
    try {
      const next = await (await fetch(HOST, { method: 'POST', body: JSON.stringify({ said }) })).json() as { op: string; arg: string };
      try { said = await run(next.op, next.arg); } catch (error) { said = `error ${String(error)}`; }
    } catch { said = null; await new Promise(done => setTimeout(done, 1000)); }
  }
};
setTimeout(loop, 3000);
