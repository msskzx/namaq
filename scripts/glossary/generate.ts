import { generateGraphGlossary } from './graphGlossary';
import type { Vocabulary } from './values';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { unitQualifiers, unitRoleOwners } from '../../src/lib/glossary/capabilities';
import { byDefinitionId, loadRegistry, registry } from '../../src/lib/glossary/registry';
import type { Definition } from '../../src/lib/glossary/schema';

const hash = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex');

export function fingerprints(entries: Definition[], values: Vocabulary = {}) {
  const rows = entries.toSorted(byDefinitionId);
  return {
    display: hash(rows.map(row => [row.id,row.label,'reverseLabel' in row && row.reverseLabel,
      row.kind === 'entity' && Object.keys(row.types).sort().map(key=>[key,row.types[key]])])),
    extraction: hash(rows.filter(row => row.kind === 'vocabulary').map(row =>
      [row.id,row.predicate,row.owner,row.role,row.include,row.exclude,row.context,row.handler])),
    meaning: hash(rows.filter(row => row.kind !== 'vocabulary').map(row =>
      Object.fromEntries(Object.entries(row).filter(([key]) => !['label','reverseLabel','revision'].includes(key))
        .map(([key,value]) => [key,key === 'types' ? Object.keys(value).sort() : value])))),
    values: hash(Object.keys(values).sort().map(id => [id,values[id]])),
    revisions: hash(rows.map(row => [row.id,row.revision])),
  };
}

export function generate(input: Definition[], values: Vocabulary) {
  const entries = registry(input);
  const tokens = new Set<string>();
  const tokenOf = (id: string) => id.toUpperCase().replace(/[.-]/g,'_');
  for (const { id,kind } of entries) {
    const token = kind+'/'+tokenOf(id);
    if (tokens.has(token)) throw new Error('export token collision '+token);
    tokens.add(token);
  }
  const rows = entries.filter(row => 'order' in row).filter(row => row.shape !== 'reading' && row.shape !== 'graph').sort((a,b) => a.order-b.order);
  if (!rows.length) throw new Error('empty predicate vocabulary');
  const metadata = rows.map(row => {
    const {id,kind,shape,domain,adr,source} = row;
    const target = row.kind === 'relation' ? row.target : [];
    const fields = row.kind === 'property'
      ? {roles:row.roles,roleOwners:unitRoleOwners(row)}
      : {qualifiers:unitQualifiers(row)};
    return '  '+JSON.stringify(id)+': '+JSON.stringify({kind,shape,domain,adr,source,target,...fields,values:values[id],token:tokenOf(id)})+',';
  });
  return [
    'export const predicates = '+JSON.stringify(rows.map(row => row.id))+' as const;',
    'export const predicateMetadata = {', ...metadata, '} as const;',
    'export const glossaryHashes = '+JSON.stringify(fingerprints(entries,values))+' as const;', '',
  ].join('\n');
}

export function checkGenerated({entries,values}=loadRegistry()) {
  if (generateGraphGlossary(entries) !== readFileSync('shared/graphGlossary.ts','utf8'))
    throw new Error('stale graph glossary, run npm run graph:glossary -- --generate');
  if (generate(entries,values) !== readFileSync('src/lib/glossary/generated.ts','utf8'))
    throw new Error('stale predicates, run npm run graph:glossary -- --generate');
}

export function generateGlossary() {
  const {entries,values} = loadRegistry();
  writeFileSync('shared/graphGlossary.ts',generateGraphGlossary(entries));
  writeFileSync('src/lib/glossary/generated.ts',generate(entries,values));
}

if (process.argv[1]?.endsWith('/generate.ts')) generateGlossary();
