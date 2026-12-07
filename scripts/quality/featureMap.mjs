import { SCREENS } from '../../e2e/featureMap.mjs';
import { mapData, routeFiles } from '../../e2e/featureMapPages.mjs';
import { brokenRules } from '../../e2e/featureRules.mjs';

export function featureMapCounts() {
  const data = mapData();
  const pairs = new Set(data.links.filter(link => link.target).flatMap(link => link.in.map(screen => `${screen.file} ${link.target.file}`)));
  const rows = [
    { measure: 'route files in mobile/src/app', count: routeFiles().length },
    { measure: 'screens with a name on the map', count: SCREENS.length },
    { measure: 'screens reachable from the tab bar', count: SCREENS.filter(screen => !screen.unlinked).length },
    { measure: 'ways into a screen found in the code', count: data.links.length },
    { measure: 'screen-to-screen pairs', count: pairs.size },
    { measure: 'sheets and menus found (kinds)', count: `${data.sheets.length} (${new Set(data.sheets.map(item => item.sheet)).size})` },
  ];
  for (const [rule, broken] of Object.entries(brokenRules(data))) rows.push({ measure: `places breaking «${rule}»`, count: new Set(broken).size });
  return rows;
}
