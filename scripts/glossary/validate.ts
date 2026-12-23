import { loadGlossary } from '../../src/lib/glossary/registry';

const definitions = loadGlossary();
console.log(definitions.length, 'validated definitions');
