set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
revision=$(git rev-parse HEAD)
node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exitCode = major === 22 && minor >= 16 ? 0 : 1' || { echo 'Use Node 22.16 or newer in the 22.x line' >&2; exit 1; }
git diff --quiet HEAD -- package.json package-lock.json || { echo 'Use the dependencies at HEAD' >&2; exit 1; }
root=$PWD
runs=$(mktemp -d "${TMPDIR:-/tmp}/namaq-rebuild.XXXXXXXX")
printf 'Revision %s, Node %s, evidence %s\n' "$revision" "$(node --version)" "$runs"
for run in first second; do
  mkdir "$runs/$run"
  git archive "$revision" | tar -xf - -C "$runs/$run"
  (
    cd "$runs/$run"
    ln -s "$root/node_modules" node_modules
    mkdir -p .cache/inputs
    if test -d "$root/.cache/inputs"; then
      cp -R "$root/.cache/inputs/." .cache/inputs/
    fi
    npm run graph:ingest
    npm run graph:build -- --target=phone --offline --frozen-lock
    npm run graph:validate -- --only=phone
    npm run graph:test-phone
    node --max-old-space-size=8192 --import tsx scripts/graph/evaluation/regeneration.ts
  ) 2>&1 | tee "$runs/$run.log"
done
for part in manifest review answers; do
  diff -u "$runs/first/.cache/graph/$part.json" "$runs/second/.cache/graph/$part.json"
done
printf 'Both frozen builds reproduced the graph, review records and reader answers.\n'
