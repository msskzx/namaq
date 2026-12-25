import order from '../data/battles/order.json';
import type { AppCite } from './battle';

export type AppBattleOrder = { year: number; battles: { battle: string; refs: AppCite[]; asTold?: true }[] }[];

const ORDER = order as AppBattleOrder;

export const orderIn = (year: number) => ORDER.find(each => each.year === year)?.battles ?? [];
