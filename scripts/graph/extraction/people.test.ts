import { expect,it } from 'vitest';
import { digest,verify } from '../assembly/package';
import { peopleLayer,peopleReader,readPage,resolveMention,verifyLineages } from './people';

it('reuses unchanged pages and refuses replay after a text or reading rule change',()=>{
  const reader=peopleReader();
  const text='زيد بن عمرو';
  const page=readPage('1/1',text,reader,'fresh');
  expect(page.candidates.map(c=>c.anchor)).toEqual(['1/1-p1']);
  expect(readPage(page.key,text,reader,'incremental',page)).toBe(page);
  expect(readPage(page.key,text+'و',reader,'incremental',page)).not.toBe(page);
  expect(()=>readPage(page.key,text+'و',reader,'replay',page)).toThrow(/stale/);
  expect(()=>readPage(page.key,text,{...reader,rules:'changed'},'replay',page)).toThrow(/stale/);
});

it('keeps a transmitter on hold and rejects a repeated or changed name selection',()=>{
  const exact='زيد بن عمرو';
  const held={anchor:'1/1-p1',paragraphHash:digest(exact),exact,status:'held' as const,basis:'transmitter'};
  expect(resolveMention(held,exact,'source','rules')).toBeUndefined();
  expect(()=>resolveMention(held,exact+'و','source','rules')).toThrow(/changed/);
  const twice=exact+' '+exact;
  expect(()=>resolveMention({...held,paragraphHash:digest(twice)},twice,'source','rules')).toThrow(/ambiguous/);
});

it('binds research people to their reviewed passages without creating relationships',()=>{
  const layer=peopleLayer();
  expect(layer.entities.length).toBeGreaterThan(0);
  expect(layer.relations).toEqual([]);
  verify(layer,layer);
  const first=layer.entities[0];
  first.attestations=['unrelated'];
  expect(()=>verify(layer,layer)).toThrow(/person reading mismatch/);
});

it('rejects a lineage when the continuation changes even if the heading is unchanged',()=>{
  const exact='عمرو',next='ابن عوف بن مبذول';
  const row={anchor:'1/1-p1',paragraphHash:digest(exact),exact,status:'proposed' as const,basis:'lineage',person:'amr',nextHash:digest(next)};
  expect(resolveMention(row,exact,'source','rules',next)?.continuation).toBe(next);
  expect(()=>resolveMention(row,exact,'source','rules','ابن زيد')).toThrow(/continuation/);
});

it('requires the printed grandfather and rejects conflicting identity assignments',()=>{
  const exact='زيد بن حرام',quote=exact+' بن كعب';
  const row={anchor:'1/1-p1',paragraphHash:digest(quote),exact,status:'accepted' as const,person:'first',
    lineage:['زيد','حرام','كعب'] as [string,string,string],resolution:'unique-uncontested' as const,basis:'reviewed'};
  const other={...row,person:'second',lineage:['زيد','حرام','جندب'] as [string,string,string]};
  expect(resolveMention(row,quote,'source','rules')?.status).toBe('accepted');
  expect(()=>resolveMention(other,quote,'source','rules')).toThrow(/unsupported lineage/);
  expect(()=>verifyLineages([row,other])).not.toThrow();
  expect(()=>verifyLineages([row,{...row,person:other.person}])).toThrow(/conflicting lineage/);
  expect(()=>verifyLineages([row,{...other,person:row.person}])).toThrow(/conflicting lineage/);
});

it('accepts a continuous heading lineage and rejects intervening subjects or missing generations',()=>{
  const read=(quote:string,next:string)=>{
    const row={anchor:'1/1-p1',paragraphHash:digest(quote),exact:'عمرو',status:'accepted' as const,person:'amr',
      lineage:['عمرو','عوف','مبذول'] as [string,string,string],resolution:'unique-uncontested' as const,
      basis:'reviewed continuation',nextHash:digest(next)};
    return resolveMention(row,quote,'source','rules',next);
  };
  const heading='٥٠ - نسيبة بنت كعب بن عمرو الأنصارية * (٤)';
  const next='ابن عوف بن مبذول، الفاضلة';
  expect(read(heading,next)?.continuation).toBe(next);
  expect(()=>read(heading,'٥١ - ابن عوف بن مبذول')).toThrow(/heading continuation/);
  expect(()=>read(heading,'قال ابن عوف بن مبذول')).toThrow(/heading continuation/);
  expect(()=>read(heading,'ابن عوف.')).toThrow(/unsupported lineage/);
  expect(()=>read(heading.replace('الأنصارية','بن سعد الأنصارية'),next)).toThrow(/heading continuation/);
});

it('requires accepted names on their own person and rejects altered or missing facts during replay',()=>{
  const layer=peopleLayer();
  const facts=layer.entities.flatMap(e=>e.facts);
  for(const {id,payload} of layer.witnesses!){
    if(!('paragraphHash' in payload))continue;
    const selected=facts.filter(f=>f.evidence.includes(id));
    if(payload.status==='accepted'){
      expect(selected.length).toBeGreaterThan(0);
      if(payload.kunya)expect(selected).toContainEqual(expect.objectContaining({predicate:'name.kunya',value:payload.kunya.name}));
    }else expect(selected).toEqual([]);
  }
  const owner=layer.entities.find(e=>e.facts.length)!;
  const fact=owner.facts.pop()!;
  expect(()=>verify(layer,layer)).toThrow(/missing reviewed property/);
  layer.entities.find(e=>e!==owner)!.facts.push(fact);
  expect(()=>verify(layer,layer)).toThrow(/invalid reviewed property/);
  owner.facts.push({...fact,value:'unverified'});
  layer.entities.find(e=>e!==owner)!.facts.pop();
  expect(()=>verify(layer,layer)).toThrow(/invalid reviewed property/);
});

it('binds a trailing kunya to the reviewed lineage only when it immediately follows it',()=>{
  const exact='سعد بن خالد بن عمرو';
  function read(context:string){
    return resolveMention({anchor:'1/1-p1',person:'subject',status:'accepted',resolution:'context',exact,name:exact,
      context,basis:'Named lineage',kunya:{name:'أبو زيد',support:'Apposition'},paragraphHash:digest(context)},context,'source','rules');
  }
  expect(read(exact+'، أبو زيد الأنصاري')?.kunya?.name).toBe('أبو زيد');
  expect(()=>read(exact+'، وأخوه أبو زيد الأنصاري')).toThrow(/unsupported kunya/);
  expect(()=>read(exact+'، أبو زيدان')).toThrow(/unsupported kunya/);
});
