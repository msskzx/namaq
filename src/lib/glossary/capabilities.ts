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
