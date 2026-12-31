import { BATTLES, placeOf, placeSlugOf, placeTies } from '@shared/history';
import { knownPlaces, searchPlaces } from '@shared/mapPlaces';
import { once } from '@shared/once';

export const mapPlaces = once(() => knownPlaces(BATTLES, placeTies(), { bySlug: placeOf, byName: name => placeOf(placeSlugOf(name) ?? '') }));

export const placesFound = (query: string) => searchPlaces(mapPlaces(), query);
