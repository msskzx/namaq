import sys
here=sys.argv[1]
open('src/driver.ts','w').write(open(here+'/driver.ts').read())
p='index.ts';s=open(p).read();assert 'renderRootComponent(Root)' in s
open(p,'w').write("import { createElement } from 'react';\nimport { Spy } from './src/driver';\n"+s.replace('renderRootComponent(Root)','renderRootComponent(() => createElement(Spy, null, createElement(Root)))'))
open('src/screens/personTitles.tsx','w').write('''import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FeedQuiz } from '@/components/HomeFeed';
import { usePalette } from '@/lib/theme';
export default function Try() {
  const palette = usePalette();
  const { slug = '0' } = useLocalSearchParams<{ slug?: string }>();
  (globalThis as any).__v = Number(slug);
  return <View style={{ flex: 1, backgroundColor: palette.paper, paddingTop: 60 }}><ScrollView key={slug}><FeedQuiz kind="TARAJIM_NASAB" seed={119} palette={palette} /></ScrollView></View>;
}
''')
p='src/components/QuizDrawings.tsx';s=open(p).read()
a="return <View style={{ flexShrink: 1 }}><Chip role=\"text\" on={false}";assert a in s
open(p,'w').write(s.replace(a,"return <View style={{ flexShrink: (globalThis as any).__v === 1 ? 0 : 1 }}><Chip role=\"text\" on={false}"))
s=open(p).read()
a="<View key={slug} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 4 }}><Name";assert a in s
open(p,'w').write(s.replace(a,"<View key={slug} style={{ ...((globalThis as any).__v === 3 ? { width: '50%' } : { flex: 1 }), alignItems: 'center', paddingHorizontal: 4 }}><Name"))
p='src/ui/Chip.tsx';s=open(p).read()
a="gap: GAP, flexGrow: 1,";assert a in s
open(p,'w').write(s.replace(a,"gap: GAP, flexGrow: (globalThis as any).__v === 2 ? 0 : 1,"))
