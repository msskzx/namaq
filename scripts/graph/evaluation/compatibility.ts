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
map('HOLDS_TITLE','LAQAB','Classified title reference on the person');
for (const id of [...fates,'ABSENT_FROM','PARTICIPATED_IN','INVOLVED_IN','COMPANION_OF','PACT_BROTHER','PATERNAL_COUSIN']) map(id,id);

export function guideFor(entries:Definition[],label:string,subject:string,object:string) {
  const rule = rules.get(label);
  if (!rule) throw new Error('unmapped relationship '+label);
  const target = entries.find(d=>d.id===rule.target);
  const title = rule.target==='LAQAB';
  if (!target || (!title && target.kind!=='relation') || (title && target.kind!=='property') ||
      !('shape' in target) || target.shape==='reserved') throw new Error('invalid target '+rule.target);
  const [a,b] = rule.direction==='reverse' ? [object,subject] : [subject,object];
  function accepts(kinds:string[],id:string) {
    if (id==='BATTLE') id='EVENT';
    return kinds.includes(id) && entries.some(d=>d.kind==='entity' && d.id===id);
  }
  if (!accepts(target.source,a) || (target.kind==='relation' ? !accepts(target.target,b) : b!=='TITLE'))
    throw new Error('invalid endpoints '+label+' '+subject+' → '+object);
  return rule;
}

export const fields = new Map<string,[string,string?]>([
  ['fullName',['NAME','full']],['kunya',['KUNYA']],['sex',['SEX']],['appearance',['APPEARANCE']],['virtues',['VIRTUE']],
  ['titles',['LAQAB']],['deathYearHijri',['DEATH_DATE','year']],['birthYearHijri',['BIRTH_DATE','year']],
  ['placeOfDeathArabic',['DEATH_PLACE_WORDING']],['location',['HAPPENED_AT']],['tribalAffiliation',['AFFILIATED_WITH']],
  ['utterance',['UTTERANCE']],['ayat',['ABOUT_AYAH or REVEALED_ABOUT after reading']],
  ['name',['Inspect identity and printed name']],['description',['Keep narrative with its attribution']],
  ['hijriYear',['EVENT_DATE','year']],['engagement',['TYPE','expedition']],
  ['muslimForceCount',['COUNT','muslims']],['nonMuslimForceCount',['COUNT','others']],
  ['muslimDeathCount',['KILLED_COUNT','muslims']],['nonMuslimDeathCount',['KILLED_COUNT','others']],
]);
