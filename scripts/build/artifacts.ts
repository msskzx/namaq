import { spawnSync } from 'node:child_process';
import { readManifest } from './manifest';

export const artifacts:Record<string,string> = {
  'books:files':'scripts/books/writeBookFiles.ts',
  'quran:topics':'scripts/quran/buildSurahTopics.ts',
  'quran:irab':'scripts/quran/buildIrab.ts',
  'quran:kashshaf':'scripts/quran/buildKashshaf.ts',
  'quran:book-pages':'scripts/quran/buildBookPages.ts',
  'quran:mutashabih-books':'scripts/quran/buildMutashabihBooks.ts',
  'quran:mutashabih-answers':'scripts/quran/buildMutashabihAnswers.ts',
  'quran:mutashabih-quotes':'scripts/quran/buildMutashabihQuotes.ts',
  'quran:itqan-balagha':'scripts/quran/buildItqanBalagha.ts',
  'quran:balagha-terms':'scripts/quran/buildBalaghaTerms.ts',
  'quran:gharib':'scripts/quran/buildGharib.ts',
  'quran:ayah-quizzes':'scripts/quran/buildAyahQuizzes.ts',
  'quran:compare-pairs':'scripts/quran/buildComparePairs.ts',
  'quran:within-pairs':'scripts/quran/buildWithinPairs.ts',
  'quran:passage-pairs':'scripts/quran/buildPassagePairs.ts',
  'quran:compare-cards':'scripts/quran/buildCompareCards.ts',
  'quran:similar':'scripts/quran/buildSimilar.ts',
  'quran:prophet-stories':'scripts/quran/buildProphetStories.ts',
  'hadith:bayquniyya':'scripts/hadith/buildBayquniyya.ts',
  'battles:land':'scripts/battles/buildLand.ts',
  'battles:lands':'scripts/battles/buildLands.ts',
  'battles:order':'scripts/battles/buildOrder.ts',
};

export function tool(file:string,args:string[]=[],phone=false) {
  const result = spawnSync(process.execPath,['--max-old-space-size=8192','--import','tsx',
    ...(phone?['--import','./scripts/build/openStudy.mjs']:[]),file,...args],{stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status!==0) {
    process.exitCode = result.status??1;
    throw Error('Failed '+file);
  }
}

export function buildArtifacts(name:string,args:string[]) {
  const manifest = readManifest();
  const built = new Set<string>();
  function build(key:string) {
    if (built.has(key)) return;
    if (!Object.hasOwn(artifacts,key)) throw Error('Unknown artifact '+key);
    for (const path of Object.keys(manifest[key]?.files??{})) {
      const dependency = Object.keys(manifest).find(id=>path in manifest[id].outputs);
      if (dependency && dependency!==key) build(dependency);
    }
    tool(artifacts[key],key===name?args:[]);
    built.add(key);
  }
  if (name==='manifest') Object.keys(manifest).forEach(build);
  else build(name);
}
