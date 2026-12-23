import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { siyarUrl } from '../../../src/lib/catalog/siyarPages';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { digest } from './records';

const page=z.number().int().positive();
const spans=z.array(z.object({page,start:z.number().int().nonnegative(),end:z.number().int().positive()}).strict()).min(1);
const selection=z.object({
  id:z.string().min(1),title:z.string().trim().min(1),people:z.array(z.string().min(1)),
  pages:z.array(z.object({page,hash:z.string().length(64)}).strict()).min(1),
  chain:spans,quote:spans,grading:spans,
}).strict();
const group=z.object({
  event:z.string().min(1),source:z.literal('siyar-alam-al-nubala-risalah'),volume:page,
  selections:z.array(selection).min(1),
}).strict();

function readMoment({source,volume}:z.infer<typeof group>,item:z.infer<typeof selection>){
  const {id,title,people}=item;
  let body='';
  const pages=new Map(item.pages.map(({page,hash},i)=>{
    if(i&&item.pages[i-1].page+1!==page)throw Error('nonconsecutive moment pages '+id);
    const path='data/history/sources/'+source+'/v'+volume+'/'+page+'.md';
    const text=readFileSync(path,'utf8');
    if(digest(text)!==hash)throw Error('changed battle page '+path);
    if(i)body+='\n';
    const offset=body.length;
    body+=text;
    return [page,{hash,offset,text,url:siyarUrl(volume,page)}];
  }));
  let previous:number|undefined;
  function passage(parts:z.infer<typeof spans>){
    return parts.map(({page,start,end})=>{
      const printed=pages.get(page);
      if(!printed||start>=end||end>printed.text.length)throw Error('invalid battle span '+id);
      const at=printed.offset+start;
      if(previous!==undefined&&(previous>at||!/^[\s،]*$/u.test(body.slice(previous,at))))
        throw Error('overlapping or skipped battle text '+id);
      previous=printed.offset+end;
      return {page,start,end,hash:printed.hash,url:printed.url,text:printed.text.slice(start,end)};
    });
  }
  return {id,title,source,volume,people:people.map(slug=>keyOf('PERSON',slug)),
    chain:passage(item.chain),quote:passage(item.quote),grading:passage(item.grading)};
}

export function battleMoments(entities:ReadonlySet<string>,input:unknown=JSON.parse(readFileSync('data/graph/decisions/battle-moments.json','utf8'))){
  const result=new Map<string,ReturnType<typeof readMoment>[]>();
  const ids=new Set<string>();
  for(const row of z.array(group).parse(input)){
    const event=keyOf('EVENT',row.event);
    if(result.has(event)||!entities.has(event))throw Error('invalid battle event '+event);
    result.set(event,row.selections.map(item=>{
      const moment=readMoment(row,item);
      if(ids.has(moment.id)||moment.people.some(id=>!entities.has(id))||new Set(moment.people).size!==moment.people.length)
        throw Error('invalid battle moment identity '+moment.id);
      ids.add(moment.id);
      return moment;
    }));
  }
  return result;
}
