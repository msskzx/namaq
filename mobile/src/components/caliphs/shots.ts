import { memo, type ComponentType } from 'react';
import type { CaliphKey, CaliphTextKey } from '@shared/scenes/caliphs';
import { Cave, Doors, Thawr, THAWR_MOUTH, Uhud } from './AbuBakr';
import { Ard, Habbah, Masjid, Rayah, Tabuk } from './Ali';
import type { Shot } from './parts';
import { Afaq, Gate, Nur, Nurayn, Rumah } from './Uthman';

export const SHOTS: Record<CaliphTextKey, ComponentType<Shot>> = {
  cave: memo(Cave), uhud: memo(Uhud), doors: memo(Doors), nurayn: memo(Nurayn), rumah: memo(Rumah), gate: memo(Gate), afaq: memo(Afaq),
  masjid: memo(Masjid), rayah: memo(Rayah), tabuk: memo(Tabuk), habbah: memo(Habbah),
};

export const NAME_SHOTS: Record<CaliphKey, { Drawn: ComponentType<Shot>; into?: readonly [number, number] }> = {
  'abu-bakr': { Drawn: memo(Thawr), into: THAWR_MOUTH }, uthman: { Drawn: memo(Nur) }, ali: { Drawn: memo(Ard) },
};

export const COVER_SHOTS: Record<CaliphKey, CaliphTextKey> = { 'abu-bakr': 'doors', uthman: 'nurayn', ali: 'rayah' };
