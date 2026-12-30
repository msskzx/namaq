type Predicate = {
  kind: 'property' | 'relation';
  shape: string;
  source: readonly string[];
  target?: readonly string[];
};

const identified = new Set(['PERSON','EVENT','PLACE','AYAH']);

function unitPropertyOwner(shape:string, owner:string) {
  if (owner === 'EVENT') return shape === 'parsedOrSpans' || shape === 'classified';
  return owner === 'PERSON' && shape !== 'parsedOrSpans';
}

export function unitEndpoints(row:Predicate) {
  if (['reading','reserved','graph'].includes(row.shape)) return {source:[], target:[]};
  const source = row.source.filter(owner => row.kind === 'property'
    ? unitPropertyOwner(row.shape,owner) : identified.has(owner));
  const target = (row.target ?? []).filter(owner => identified.has(owner));
  return {source,target};
}

export function readingOwners(property:Predicate) {
  const {source} = unitEndpoints(property);
  return property.source.filter(owner => owner === 'PLACE' || source.includes(owner));
}

export function supportsUnit(row:Predicate) {
  const {source,target} = unitEndpoints(row);
  return source.length > 0 && (row.shape !== 'object' || target.length > 0);
}

type Relation = Predicate & {edgeFacts?:readonly string[]; qualifiers:readonly string[]};

export function unitEdgeFacts(row:Relation) {
  const {source} = unitEndpoints(row);
  if (row.shape !== 'object') return [];
  return (row.edgeFacts ?? []).filter(key =>
    key === 'with' && source.includes('PERSON') ||
    key === 'said' && source.some(kind => kind === 'PERSON' || kind === 'PLACE'));
}

export function unitQualifiers(row:Relation) {
  return [...row.qualifiers.filter(key => key === 'word' || key === 'status'), ...unitEdgeFacts(row)];
}

export function unitRoleOwners(row:Predicate & {roleOwners?:Record<string,string>}) {
  if (!row.roleOwners) return undefined;
  const {source} = unitEndpoints(row);
  return Object.fromEntries(Object.entries(row.roleOwners).filter(([,owner]) => source.includes(owner)));
}
