set -eu
first=
for round in a b; do
  dest=$(mktemp -d "${TMPDIR:-/tmp}/namaq-reader-$round.XXXXXX")
  echo "$dest"
  mkdir -p "$dest/shared/data/"{quran,tarajim} "$dest/data/"{entities,hadith} "$dest/.cache"
  ln -s "$PWD/node_modules" "$dest/node_modules"
  cp package.json tsconfig.json "$dest/"
  cp -R scripts "$dest/"
  mkdir -p "$dest/mobile/src/lib"
  cp mobile/src/lib/graphPeople.ts "$dest/mobile/src/lib/"
  rsync -a --exclude="/lib/quran/compare/pairs.json" --exclude="/lib/quran/compare/passagePairs.json" --exclude="/lib/quran/compare/withinPairs.json" --exclude="/lib/quran/compare/similar.json" src/ "$dest/src/"
  rsync -a --exclude=/data --exclude=pools.json --exclude=feedLists.json --exclude=peoplePairs.json shared/ "$dest/shared/"
  cp shared/data/quran/{surahs,branchVerdicts,compareViews}.json "$dest/shared/data/quran/"
  cp shared/data/tarajim/{nasabSlips,virtueQuizSkip,namesQuizSkip}.json "$dest/shared/data/tarajim/"
  cp -R data/{glossary,graph,history,works,quran,inputs.lock.json} "$dest/data/"
  cp -R data/entities/{people,battleNames.json} "$dest/data/entities/"
  cp data/hadith/{forty-map,bukhari-numbers,muslim-numbers,sahih-text-decisions}.json "$dest/data/hadith/"
  cp -R .cache/inputs "$dest/.cache/"
  (
    cd "$dest"
    npm run graph:build
    node --max-old-space-size=8192 --import tsx scripts/graph/evaluation/offline.ts
  )
  outputs=("$dest"/.cache/graph/evaluation/offline-*)
  result=${outputs[0]}
  if [[ -n "$first" ]]; then
    cmp "$first/content.sqlite" "$result/content.sqlite"
    cmp "$first/maqayis/content.sqlite" "$result/maqayis/content.sqlite"
  else
    first=$result
  fi
done
node --max-old-space-size=8192 --import tsx scripts/graph/evaluation/offlineComparison.ts "$first"
