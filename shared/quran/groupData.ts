import groups from '../data/quran/mutashabih.json';
import type { Stored } from './mutashabih/groupText';

export const groupData = () => groups as unknown as Stored[];
