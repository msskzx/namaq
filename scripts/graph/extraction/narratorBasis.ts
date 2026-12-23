import { citation } from '../../../src/lib/knowledge/evidence';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';

export function narratorBasis() {
  const lookup=unitLookup(loadModel('.'));
  return (basis:{unit:string;span:string;quote:string;pageHash:string},name:string,person:string)=>{
    const file=lookup(basis.unit)?.file;
    if (!file || !file.identifications.some(i=>i.agent===person && i.status!=='REJECTED' &&
        i.basis.some(b=>b.span===basis.span) && file.mentions.some(m=>m.id===i.mention && m.exact===name && m.parent!==basis.span))) return false;
    const span=citation(lookup,basis.unit,basis.span);
    return span.raw===basis.quote && span.pageHash===basis.pageHash;
  };
}
