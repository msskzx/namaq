from pathlib import Path
import csv,json,hashlib,sqlite3
p=Path(__file__).parent
def read(f):return json.loads(f.read_text())
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
root=Path('.cache/graph/research/recovered')
control=read(root/'current.json')
graph=root/control['reviewHash']/'history'/control['build']/'json'
edges=read(graph/'relations.json')
unit='siyar-v6-114-umm-kulthum-bint-ali'
jobs=read(p/'scope114.json')['jobs']
assert jobs and all(j['unit']==unit for j in jobs)
source=Path('data/history/sources/siyar-alam-al-nubala-risalah/v6')
assert control['build'] in ('3a3dc5815e3f03e4690faa7453201451eaac70b958ccd9817699f02162dae035','4e518be35146f5332812f6e6486c93c7567b9cf4f2ccceb0a66672601a58e424','ba289f28d7c72724eb2408f05ce84bde80c8182f52f9ca55783a517567bd678b')
for page,expected in {500: 'b857809d8007da7f4772b8ed7996e73d490867af766967ec04cec6c0f4ef8726', 501: '2c2d056f2bc78731584612fe92d13161ea274e0cdd7bf79018362e538d9f4fcd', 502: '2a204d435c3db7d3ec4f5b10e2418322731bbbd9dcb20fc922411764fd5c7e41'}.items():
 assert sha(source/f'{page}.md')==expected
readers=[read(p/f'reader{i}.json') for i in (1,2)]
for rows in readers:
 for row in rows:
  assert row['quote'] and (row['page'],row['line'])>=(500,5)
  assert row['quote'] in (source/str(row['page'])).with_suffix('.md').read_text().splitlines()[row['line']-1]
old={k:list(csv.reader((p/(k+'.tsv')).open(),delimiter='\t')) for k in ('guided','open')}
family=[4,5,6,7,8,9,11,15,16,17,27,30,31,32,33,36,37,38,39,41,42,43,44,45,46,47,48,53,55,54,57,58,59,62]
transmission=[13,17,18,40,41,50,76,81]
def active(reader,pred):
 return [(i,x) for i,x in enumerate(reader,1) if x['decision']=='candidate' and x['predicate'] in pred]
ids={'أم كلثوم بنت علي':'umm-kulthum-bint-ali','علي بن أبي طالب':'ali-ibn-abi-talib','أبو طالب':'abu-talib','الحسن':'al-hasan-ibn-ali','الحسين':'al-husayn-ibn-ali','عمر بن الخطاب':'umar-ibn-al-khattab','الخطاب':'al-khattab-ibn-nufayl','زيد بن عمر':'zayd-ibn-umar','عون بن جعفر':'awn-ibn-jaafar','جعفر بن أبي طالب':'jaafar-ibn-abi-talib','محمد بن جعفر':'muhammad-ibn-jaafar','عبد الله بن جعفر':'abdullah-ibn-jaafar'}
result=[]
for file,indices,types in [('guided',family,{'MARRIED','CHILD_OF','SIBLING_OF'}),('open',transmission,{'NARRATED_FROM'})]:
 sets=[active(r,types) for r in readers]
 if file=='guided':
  sets[0]=[x for x in sets[0] if x[0]!=76]
  sets[1]=[x for x in sets[1] if x[0]!=53]
  sets[1][21],sets[1][22]=sets[1][22],sets[1][21]
 for index,(i,a),(j,b) in zip(indices,*sets,strict=True):
  v,l,s,k,o=old[file][index-1][:5]
  assert (a['page'],a['line'],a['predicate'])==(b['page'],b['line'],b['predicate'])==(int(v),int(l),'NARRATED_FROM' if k=='HEARD_FROM' else k)
  pair=(ids.get(s),ids.get(o))
  matches=[]
  for e in edges:
   if e['kind']!=k:continue
   actual=(json.loads(e['from'])[1],json.loads(e['to'])[1])
   if actual==pair or (k in ('MARRIED','SIBLING_OF') and actual==pair[::-1]):matches.append(e['id'])
  result.append(dict(reader1=i,reader2=j,oldFile=file,oldRow=index,page=v,line=l,subject=s,predicate=k,object=o,graphIDs=matches,authored=any(unit in m for m in matches)))
for name in old:
 subset=[r for r in result if r['oldFile']==name]
 for f in ('predicate','graphIDs','authored'):
  print(name,f,len(set((r['subject'],r['predicate'],r['object']) for r in subset if r[f])))
print('matched row references',len(result))

db=sqlite3.connect((graph.parent/'sqlite/content.sqlite').resolve().as_uri()+'?mode=ro',uri=True)
for row in result:
 refs=[]
 for edge in row['graphIDs']:
  for record, in db.execute('select record from evidence e join citation c on c.ref=e.id where c.edge=?',(edge,)):
   for statement in json.loads(record)['evidence']['statements']:
    for q in statement['quotes']:
     if q['witness']['slug']!='siyar-alam-al-nubala-risalah' or q['volume']!=6 or q['page']!=row['page']:continue
     body=(source/(q['page']+'.md')).read_text()
     loc=json.loads(q['anchor'])
     lines=range(body.count('\n',0,int(loc[1]))+1,body.count('\n',0,int(loc[2]))+2)
     if int(row['line']) in lines:refs.append(q['id'])
 row['sameStatementLine']=refs
print('additional line candidates', [r['oldRow'] for r in result if r['graphIDs'] and not r['sameStatementLine']])
(root/('siyar114-'+control['build']+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
