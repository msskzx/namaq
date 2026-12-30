import { closeSync,openSync,renameSync,unlinkSync,writeFileSync } from 'node:fs';
import { z } from 'zod';

const nonblank = z.string().trim().min(1);
export const review = z.strictObject({
  readers:z.array(nonblank).length(2),
  verifier:nonblank,
  issue:z.strictObject({page:z.string().min(1),quote:z.string().min(1),question:nonblank}).optional(),
}).refine(r=>new Set([...r.readers,r.verifier]).size===3,'Three distinct runs required');

type Review = z.infer<typeof review>;

export function requireFreshReview(prior:Review[], next:Review) {
  const used = new Set(prior.flatMap(r=>[...r.readers,r.verifier]));
  if ([...next.readers,next.verifier].some(id=>used.has(id))) throw Error('Changed reading needs fresh runs');
}

export function writeReviews(path:string, next:()=>unknown) {
  const temp = path+'.pending';
  let fd;
  try {
    fd = openSync(temp,'wx');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code==='EEXIST') throw Error('Reading save in progress. Retry after checking '+temp);
    throw error;
  }
  try {
    try {
      writeFileSync(fd,JSON.stringify(next(),null,2)+'\n');
    } finally {
      closeSync(fd);
    }
    renameSync(temp,path);
  } catch (error) {
    unlinkSync(temp);
    throw error;
  }
}
