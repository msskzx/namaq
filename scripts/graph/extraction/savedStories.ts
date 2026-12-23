import { resolve } from 'node:path';
import { require as load } from 'tsx/cjs/api';
import { eventFiles } from '../../../src/lib/catalog/loadCatalog';
import type { CatalogEvent,CatalogReport } from '../../../src/lib/catalog/types';
import type { CatalogStory } from './catalogStories';
import { hadithReadings,storySelections } from './hadithStories';
import { pageReadings,pageSelections } from './pageStories';

let events:readonly CatalogEvent[]|undefined;

export function storyEvents(){
  return events??=eventFiles().map(file=>(load(resolve(file),__filename) as {default:CatalogEvent}).default);
}

export function savedStories(includePages=true,from=storyEvents()):CatalogStory[]{
  return [...storySelections(from),...includePages?pageSelections(from):[]];
}

export function storyReports(from=storyEvents()){
  const readings=new Map<CatalogReport|undefined,CatalogStory>(
    [...hadithReadings(from),...pageReadings(from)].map(({catalog,reading})=>[catalog,reading]));
  return new Map(from.flatMap(event=>event.reports?.length?[[event.slug,{
    tags:event.tags??[],
    reports:event.reports.map(report=>({reading:readings.get(report)!,titles:report.moments.map(m=>m.title)})),
  }] as const]:[]));
}
