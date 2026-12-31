p='src/components/Welcome.tsx';s=open(p).read();assert 'open={!asked}' in s
open(p,'w').write(s.replace('open={!asked}','open={false}'))
open('src/driver.ts','w').write(open('../.github/sim/driver.ts').read())
p='index.ts';s=open(p).read();open(p,'w').write("import './src/driver';\n"+s)
import json
p='app.json';a=json.load(open(p))
a['expo']['ios']['infoPlist']['NSAppTransportSecurity']={'NSAllowsArbitraryLoads':True,'NSAllowsLocalNetworking':True}
json.dump(a,open(p,'w'),ensure_ascii=False,indent=2)
