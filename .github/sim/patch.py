import sys
here=sys.argv[1]
open('src/driver.ts','w').write(open(here+'/driver.ts').read())
p='index.ts';s=open(p).read();assert 'renderRootComponent(Root)' in s
open(p,'w').write("import { createElement } from 'react';\nimport { Spy } from './src/driver';\n"+s.replace('renderRootComponent(Root)','renderRootComponent(() => createElement(Spy, null, createElement(Root)))'))
