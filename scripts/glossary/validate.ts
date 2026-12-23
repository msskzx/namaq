import { loadRegistry } from '../../src/lib/glossary/registry';
import { checkGenerated } from './generate';
import { validateReferences } from './references';

const {entries,values} = loadRegistry();
validateReferences(entries);
checkGenerated({entries,values});
console.log(entries.length, 'validated definitions');
