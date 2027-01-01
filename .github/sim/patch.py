import sys
here=sys.argv[1]
open('src/driver.ts','w').write(open(here+'/driver.ts').read())
p='index.ts';s=open(p).read();assert 'renderRootComponent(Root)' in s
open(p,'w').write("import { createElement } from 'react';\nimport { Spy } from './src/driver';\n"+s.replace('renderRootComponent(Root)','renderRootComponent(() => createElement(Spy, null, createElement(Root)))'))

p='src/ui/ZoomPan.tsx';s=open(p).read()
a="  const fingers = useSharedValue<Fingers | null>(null);"
assert a in s
open(p,'w').write(s.replace(a,"  (globalThis as any).__zoom = (by: number) => { const to = coverCamera(scaleAbout(camera.get(), camera.get().s * by, width / 2, height / 2), content, view, most); camera.set(to); onSettle(to); return to; };\n"+a))
