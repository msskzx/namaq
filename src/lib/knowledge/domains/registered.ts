import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { readManifest } from '../../../../scripts/build/manifest';

export function registeredInputs() {
  const manifest = readManifest();
  return (builder:string,path:string)=>{
    const hash = manifest[builder]?.outputs[path];
    if (!hash) throw new Error('unregistered input '+path);
    const bytes = readFileSync(path);
    if (createHash('sha256').update(bytes).digest('hex')!==hash) throw new Error('changed artifact '+path);
    return {builder,path,hash,pinned:manifest[builder].pinned,text:bytes.toString('utf8')};
  };
}
