import { expect, it } from 'vitest';
import { screenBox } from '@shared/battles/atlas';
import { worldOf } from '@shared/battles/map';
import { BATTLES, placeOf, placeSlugOf, placeTies } from '@shared/history';
import { knownPlaces } from '@shared/mapPlaces';
import { headCamera } from './placeRise';

it('keeps every place in the middle of the map above its page, and never farther than the picked view', () => {
  const placed = knownPlaces(BATTLES, placeTies(), { bySlug: placeOf, byName: name => placeOf(placeSlugOf(name) ?? '') }).flatMap(place => (place.at ? [{ name: place.name, at: place.at }] : []));
  expect(placed.length).toBeGreaterThan(0);
  const view = { width: 440, height: 956 };
  const room = { top: 52, bottom: 316 };
  const world = worldOf(screenBox(placed.map(place => place.at), { ...view, top: 200, bottom: 660 }), view.width);
  const picked = view.width / (world.at([9.5, 0])[0] - world.at([0, 0])[0]);
  for (const { name, at } of placed) {
    const camera = headCamera(world, at, picked, view, room);
    const [x, y] = world.at(at).map((of, axis) => of * camera.s + [camera.x, camera.y][axis]);
    expect(camera.s, name).toBeCloseTo(picked);
    expect(x, name).toBeCloseTo(view.width / 2);
    expect(y, name).toBeCloseTo((room.top + room.bottom) / 2);
  }
});
