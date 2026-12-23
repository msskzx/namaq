import { readFileSync,readdirSync } from 'node:fs';
import { dirname,join,normalize } from 'node:path';
import { preProcessFile } from 'typescript';
import { APP_FILES,entryFor } from '../../build/appFiles';
import { readManifest } from '../../build/manifest';
import { CONTENT } from '../../phone/content';

function directImports(files:Set<string>){
  const users=new Map<string,Set<string>>();
  for(const root of ['mobile/src','shared']){
    for(const name of readdirSync(root,{recursive:true,encoding:'utf8'}).sort()){
      if(!/\.tsx?$/.test(name)||/\.(test|spec|d)\.tsx?$/.test(name))continue;
      const path=join(root,name);
      const code=readFileSync(path,'utf8');
      for(const {fileName} of preProcessFile(code,true,true).importedFiles){
        const file=normalize(fileName.startsWith('.')?join(dirname(path),fileName):
          fileName.replace(/^@shared\//,'shared/').replace(/^@\//,'mobile/src/'));
        const key=[file,file+'.js',file+'.json',file+'/index.ts']
          .map(path=>entryFor(path)??path).find(path=>files.has(path));
        if(!key)continue;
        if(!users.has(key))users.set(key,new Set());
        users.get(key)!.add(path);
      }
    }
  }
  return users;
}

export function readerInventory(){
  const builds=readManifest();
  const files=new Set([...Object.keys(APP_FILES),...CONTENT.map(x=>x.file)]);
  const builders=Object.entries(builds).map(([builder,build])=>{
    const outputs=Object.keys(build.outputs);
    const keys=[...new Set(outputs.map(path=>entryFor(path)??path))];
    for(const key of keys)files.add(key);
    return {builder,inputs:Object.keys(build.files),pinned:Object.keys(build.pinned),outputs,keys};
  });
  const imports=directImports(files);
  const readers=[...files].sort().map(key=>({
    key,source:APP_FILES[key],imports:[...imports.get(key)??[]],
    tables:CONTENT.filter(row=>row.file===key).flatMap(row=>row.parts.map(p=>p.table)),
    downstream:builders.filter(b=>b.inputs.some(path=>(entryFor(path)??path)===key)).map(b=>b.builder),
  }));
  return {builders,readers};
}

if(process.argv[1]?.endsWith('/readerInventory.ts'))console.log(JSON.stringify(readerInventory(),null,2));
