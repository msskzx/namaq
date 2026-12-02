import type { CatalogPersonFile } from '@/lib/catalog/types';

// docs/adr/0024-read-the-text-and-stop-where-it-is-unclear.md
const ummMusabAlKalbiyyah = {
  kind: 'PERSON',
  slug: 'umm-musab-al-kalbiyyah',
  hasProfile: true,
  fields: {
  },
  titles: [],
  relations: [],
} satisfies CatalogPersonFile;

export default ummMusabAlKalbiyyah;
