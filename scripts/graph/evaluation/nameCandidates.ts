import { nameWords } from '../resolution/identity';

const words=(text:string)=>nameWords(text).map(word=>word==='امرا'||word==='امريء'?'امرؤ':word);

export function nameCandidates(names:Map<string,string>,passages:Iterable<{anchor:string;quote:string;lineage?:string;continuation?:string}>) {
  const terms=[...names].map(([id,name])=>({id,tokens:words(name)})).filter(x=>x.tokens.length>1);
  const index=Object.groupBy(terms,x=>x.tokens[0]!);
  const hits=new Map<string,Map<string,string>>();
  for(const {anchor,quote,lineage,continuation} of passages){
    for(const passage of lineage&&continuation?[quote,lineage]:[quote]){
      const text=words(passage);
      for(const [i,word] of text.entries()){
        for(const key of /^[وف]/u.test(word)?[word,word.slice(1)]:[word]){
          for(const {id,tokens} of index[key]??[]){
            if(!tokens.every((token,j)=>!j||text[i+j]===token))continue;
            if(!hits.has(id))hits.set(id,new Map());
            hits.get(id)!.set(anchor,passage===quote?quote:quote+'\n'+continuation);
          }
        }
      }
    }
  }
  return hits;
}
