import { tarjamaPages, type TarjamaBook, type TarjamaPage } from '@shared/tarjamaText';
import { openPhoneDb } from './phoneDb';
import { useLoaded } from './hooks/useLoaded';

async function tarjamaOf(slug: string): Promise<TarjamaPage[]> {
  const db = await openPhoneDb();
  const row = await db.getFirstAsync<{ siyar: string | null }>(
    "SELECT siyar FROM entity WHERE id = ? AND biography IS NOT NULL", JSON.stringify(['PERSON', slug]),
  );
  return row?.siyar ? tarjamaPages(JSON.parse(row.siyar) as TarjamaBook['entries'][string]) : [];
}

export const useTarjama = (slug: string | null) => useLoaded(slug, tarjamaOf);
