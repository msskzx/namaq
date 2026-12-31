import { loadGlossary, byDefinitionId } from '../../src/lib/glossary/registry';

type Rule = {label:string;source:string[]};
type Kind = {label:string;types:Record<string,string>};

export function readGraphGlossary(entries=loadGlossary()) {
  const kinds:Record<string,Kind>={};
  const facts:Record<string,Rule & {roles?:string[];roleOwners?:Record<string,string>}>={};
  const relations:Record<string,Rule & {target:string[];inverse?:string;qualifiers?:string[];status?:'derived'|'deferred'}>={};
  for(const row of entries.toSorted(byDefinitionId)){
    if(row.kind==='vocabulary')continue;
    if(row.kind==='entity'){
      kinds[row.id]={label:row.label,types:row.types??{}};
      continue;
    }
    const rule={label:row.label,source:row.source};
    if(row.kind==='property')facts[row.id]={...rule,...(row.roles&&{roles:row.roles}),...(row.roleOwners&&{roleOwners:row.roleOwners})};
    else relations[row.id]={...rule,target:row.target,...(row.inverse&&{inverse:row.inverse}),...(row.edgeFacts&&{qualifiers:row.edgeFacts}),...(row.graphStatus && {status:row.graphStatus})};
  }
  return { kinds, facts, relations };
}

export function generateGraphGlossary(entries=loadGlossary()) {
  const sections = Object.entries(readGraphGlossary(entries)).map(([name, entries]) => {
    const rows = Object.entries(entries).map(([key, value]) => '    ' + JSON.stringify(key) + ': ' + JSON.stringify(value));
    return '  ' + name + ': {\n' + rows.join(',\n') + '\n  }';
  });
  return [
    'export const graphGlossary = {', sections.join(',\n'), '} as const;', '',
  ].join('\n');
}
