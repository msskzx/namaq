import tarjamaFile from '@shared/data/tarajim/tarjama.json';
import { tarjamaPages, type TarjamaBook, type TarjamaPage } from '@shared/tarjamaText';
import { lazyData } from './appData';
import { useLoaded } from './hooks/useLoaded';

const tarjamaOf = async (slug: string): Promise<TarjamaPage[]> => tarjamaPages(await lazyData<TarjamaBook>(tarjamaFile), slug);

export const useTarjama = (slug: string | null) => useLoaded(slug, tarjamaOf);
