import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { extractLinks } from './featureLinks.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'feature-links-'));
const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text);
};
write('lib/ways.ts', `
import { router } from 'expo-router';
const TAB_OF = { trees: '/branches', read: '/read' };
export function goTo(href) { router.navigate(href, { withAnchor: true }); }
export const openIntent = intent => goTo(TAB_OF[intent.tab]);
export const topic = (href, label) => ({ onPress: () => goTo(href), label });
export const openTool = key => goTo('/tools');
export const openBoth = slug => (slug ? goTo({ pathname: '/battle', params: { slug } }) : router.push({ pathname: '/person', params: { slug } }));
`);
write('components/Sheets.tsx', `
import { goTo } from '@/lib/ways';
export function TieSheet() { return <Button label="افتح الغزوة" onPress={() => goTo('/battle')} />; }
`);
write('components/Again.tsx', `export { TieSheet } from './Sheets';\n`);
write('screens/one.tsx', `
import { router } from 'expo-router';
import { openIntent, topic, openBoth, openTool } from '@/lib/ways';
import { TieSheet } from '@/components/Again';
export default function One() {
  const open = () => router.push('/two');
  return <>
    <Card head={topic('/three', 'افتح الثالثة')} />
    <Button label="الثانية" onPress={open} />
    <Button label="في المصحف" onPress={() => openIntent({ tab: 'read' })} />
    <Row onPress={() => openBoth('x')} />
    <Action label="القبلة" onPress={() => openTool('qibla')} />
    <TieSheet />
  </>;
}
`);
write('components/Routes.tsx', `
export const here = path => path === '/person' || path !== '/battle';
export const kind = path => { switch (path) { case '/story': return 1; default: return 0; } };
export const odd = (s, slug) => [s ?? '/person?slug=x', slug && '/battle', '/story?slug=' + slug];
`);
write('app/_layout.tsx', `export default function Layout() { return null; }\n`);
write('app/one.tsx', `import { lazyScreen } from '@/lib/lazy';\nexport default lazyScreen(() => require('@/screens/one'));\n`);
write('app/two.tsx', `export default function Two() { return null; }\n`);
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

const { links, sheets, routes } = extractLinks(root);
const found = (route: string) => links.filter(link => link.route === route);

describe('finding links in the code', () => {
  it('reads a helper that passes its route on, and the label beside it', () => {
    expect(found('/three')).toMatchObject([{ owner: 'One', how: 'goTo', label: 'افتح الثالثة', screens: ['one'] }]);
  });

  it('labels a function kept in a variable by the button that calls it', () => {
    expect(found('/two')).toMatchObject([{ how: 'push', label: 'الثانية' }]);
  });

  it('labels a call by its button, not by a key passed to it', () => {
    expect(found('/tools')).toMatchObject([{ label: 'القبلة' }]);
  });

  it('picks the route a keyed map gives for the key passed in', () => {
    expect(found('/read').map(link => link.label)).toEqual(['في المصحف']);
    expect(found('/branches')).toEqual([]);
  });

  it('keeps for each route the way its own call opens it', () => {
    expect(found('/battle').find(link => link.file === 'screens/one.tsx')).toMatchObject({ how: 'goTo' });
    expect(found('/person')).toMatchObject([{ how: 'push' }]);
  });

  it('lists every route written in the code, except where a route is only compared', () => {
    const written = routes.filter(item => item.file === 'components/Routes.tsx').map(item => item.route).sort();
    expect(written).toEqual(['/battle', '/person', '/story']);
  });

  it('follows a screen loaded by require and a component re-exported from another file', () => {
    expect(found('/battle').find(link => link.file === 'components/Sheets.tsx')).toMatchObject({ screens: ['one'], label: 'افتح الغزوة' });
    expect(sheets).toMatchObject([{ sheet: 'TieSheet', screens: ['one'] }]);
  });
});
