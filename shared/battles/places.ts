import type { AppCite, Place } from './battle';
import type { LonLat } from './map';
import { sourceById } from '../sources';

export type { Place } from './battle';
export type NamedPlace = Omit<Place, 'at'> & { at?: LonLat };

export { GEONAMES } from './geonames';

export { PLACES } from '../history';

export const LANDMARKS = ['madinah', 'makkah', 'damascus', 'jerusalem', 'ctesiphon'] as const;

const PLACE_BOOKS = ['biladi-maalim', 'shurrab-maalim', 'lughat-al-arab', 'yaqut-buldan', 'ibn-asakir-dimashq'].map(id => sourceById(id)!.title.ar + '، ');

export const placeQuote = (refs: AppCite[]): AppCite | undefined =>
  PLACE_BOOKS.flatMap(book => refs.filter(ref => ref.text && ref.cite.startsWith(book)))[0];
