import { fates } from '../../../src/lib/model/types';
import type { Definition } from '../../../src/lib/glossary/schema';

const rules = new Map<string,{target:string;direction:'forward'|'reverse'|'review';note:string}>();
function map(labels:string,target:string,note='',direction:'forward'|'reverse'|'review'='forward') {
  for (const key of labels.split(' ')) rules.set(key,{target,direction,note});
}
map('FATHER MOTHER','CHILD_OF','Parent is the recorded subject','reverse');
map('SON DAUGHTER','CHILD_OF');
map('BROTHER SISTER','SIBLING_OF','Keep unspecified unless the text specifies shared parents');
map('HALF_BROTHER','SIBLING_OF','Retain the explicit side in evidence. Silence about a parent is insufficient');
map('HUSBAND WIFE','MARRIED');
map('MILK_BROTHER','MILK_SIBLING_OF');
map('MAWLA','MAWLA_OF','Confirm client and patron roles');
map('PATRON','MAWLA_OF','Confirm the client independently','reverse');
map('ANSWERED_CALL_OF','CALLED_TO_ISLAM','Require a stated invitation and preserve the response','reverse');
map('FATHER_IN_LAW GRANDSON MATERNAL_UNCLE PATERNAL_NEPHEW PATERNAL_UNCLE','KIN_OF','Check who bears the term in each passage. Preserve the wording without inventing intermediate ties','review');
map('HOLDS_TITLE','title','Classified title reference on the person');
for (const id of [...fates,'ABSENT_FROM','PARTICIPATED_IN','INVOLVED_IN','COMPANION_OF','PACT_BROTHER','PATERNAL_COUSIN']) map(id,id);

export function guideFor(entries:Definition[],label:string,subject:string,object:string) {
  const rule = rules.get(label);
  if (!rule) throw new Error('unmapped relationship '+label);
  const target = entries.find(d=>d.id===rule.target);
  const title = rule.target==='title';
  if (!target || (!title && target.kind!=='relation') || (title && target.kind!=='property') ||
      !('shape' in target) || target.shape==='reserved') throw new Error('invalid target '+rule.target);
  const [a,b] = rule.direction==='reverse' ? [object,subject] : [subject,object];
  function accepts(kinds:string[],id:string) {
    const entity = entries.find(d=>d.kind==='entity' && d.id===id);
    return entity?.kind==='entity' && (kinds.includes(id) || !!entity.parent && kinds.includes(entity.parent));
  }
  if (!accepts(target.from,a) || !accepts(target.kind==='relation' ? target.to : ['TITLE'],b))
    throw new Error('invalid endpoints '+label+' '+subject+' → '+object);
  return rule;
}

export const fields = new Map([
  ['fullName','name.full'],['kunya','name.kunya'],['sex','sex'],['appearance','appearance'],['virtues','virtue'],
  ['titles','title'],['deathYearHijri','died.year'],['birthYearHijri','born.year'],['placeOfDeathArabic','died.place'],
  ['location','event.place'],['tribalAffiliation','AFFILIATED_WITH'],['utterance','UTTERANCE'],
  ['ayat','ABOUT_AYAH or REVEALED_ABOUT after reading'],['name','Inspect identity and printed name'],
  ['description','Keep narrative with its attribution'],['hijriYear','Keep the cited event date. Check the actual subject before interpreting the year'],
  ['engagement','Keep the catalog engagement category'],
  ...['muslimForceCount','nonMuslimForceCount','muslimDeathCount','nonMuslimDeathCount']
    .map(key=>[key,'Keep cited battle statistics. Check scope even for person records'] as const),
]);
