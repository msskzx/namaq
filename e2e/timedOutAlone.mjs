// The app-ui CI job (owner, 2026-12-21): after the full run, a test that only ran out of time is run again on its own; a test
// that failed any other way fails the job. A timeout is Playwright's test timeout (status "timedOut") or a wait that ran out:
// an error whose message names a timeout ("Timeout 40000ms exceeded", "Timeout: 10000ms"). When the page is still busy at
// the end, the checks after the test are cut off too ("exceeded the test timeout", "Test ended."). "Test ended." alone is a
// missing await, so it fails the job. An error outside any test (a worker whose teardown threw, a file that did not load) sits
// in the report's own list and fails the job too.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const REPORT = resolve('e2e/test-results.json');
const WAITED = /Timeout:? \d+ms|exceeded the test timeout of \d+ms/;
const CUT_OFF = /Test ended\./;

const run = (args, json) => spawnSync('npx', ['playwright', 'test', '-c', 'e2e', '--trace', 'off', ...args, ...(json ? ['--reporter=list,json'] : [])],
  { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: REPORT } }).status;

const plain = error => (error.message ?? error.value ?? '').replace(/\u001b\[[0-9;]*m/g, '');
const specs = suite => [...(suite.specs ?? []), ...(suite.suites ?? []).flatMap(specs)];

export function sorted(report) {
  const timedOut = [];
  const failed = (report.errors ?? []).map(error => `${error.location ? `${error.location.file}:${error.location.line}` : 'outside any test'}  ${plain(error).split('\n')[0]}`);
  for (const spec of report.suites.flatMap(specs)) {
    for (const test of spec.tests) {
      const last = test.results[test.results.length - 1];
      if (!last || ['passed', 'skipped'].includes(last.status)) continue;
      const messages = (last.errors ?? []).map(plain);
      const place = `${spec.file}:${spec.line}`;
      if (last.status === 'timedOut' || (messages.some(message => WAITED.test(message)) && messages.every(message => WAITED.test(message) || CUT_OFF.test(message)))) timedOut.push(place);
      else failed.push(`${place}  ${messages[0]?.split('\n')[0] ?? last.status}`);
    }
  }
  return { timedOut: [...new Set(timedOut)], failed: [...new Set(failed)] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const first = run(process.argv.slice(2), true);
  if (first === 0) process.exit(0);
  const { timedOut, failed } = sorted(JSON.parse(readFileSync(REPORT, 'utf8')));
  if (failed.length || !timedOut.length) {
    console.log(`\nFailed, not a timeout (not run again):\n${failed.join('\n')}`);
    process.exit(1);
  }
  console.log(`\nTimed out, run again one at a time:\n${timedOut.join('\n')}\n`);
  process.exit(run(['--workers=1', ...timedOut], false) === 0 ? 0 : 1);
}
