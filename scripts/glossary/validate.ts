import { loadRegistry } from '../../src/lib/glossary/registry';
import { checkGenerated } from './generate';
import { validateReferences } from './references';

export function validateGlossary() {
  const {entries,values} = loadRegistry();
  validateReferences(entries);
  checkGenerated({entries,values});
  return {definitions:entries.length};
}
