import { Dimensions, Platform } from 'react-native';
type Fiber = { tag: number; memoizedProps: any; stateNode: any; child: Fiber | null; sibling: Fiber | null; return: Fiber | null };
const roots = new Set<{ current: Fiber }>();
const g = globalThis as any;
const old = g.__REACT_DEVTOOLS_GLOBAL_HOOK__;
g.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { ...old, supportsFiber: true, isDisabled: false, renderers: new Map(), inject: () => 1, onCommitFiberRoot: (_: number, root: any) => { roots.add(root); }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
const HOST = 'http://127.0.0.1:9000';
const walk = (visit: (fiber: Fiber) => void) => roots.forEach(root => {
  const stack: Fiber[] = root.current ? [root.current] : [];
  while (stack.length) {
    const at = stack.pop()!;
    visit(at);
    if (at.sibling) stack.push(at.sibling);
    if (at.child && !(at.memoizedProps?.style?.display === 'none' || at.memoizedProps?.mode === 'hidden')) stack.push(at.child);
  }
});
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
