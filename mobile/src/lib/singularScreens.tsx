import { Stack } from 'expo-router';
import { SINGULAR } from './tabGroups';

const one = (name: string) => () => name;

// see docs/plans/links-stay-in-tab.md
export const singularScreens = () => SINGULAR.map(name => <Stack.Screen key={name} name={name} dangerouslySingular={one(name)} />);
