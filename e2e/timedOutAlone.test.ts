import { describe, expect, it } from 'vitest';
import { sorted } from './timedOutAlone.mjs';

const spec = (line: number, status: string, ...messages: string[]) =>
  ({ file: 'app/home.spec.ts', line, tests: [{ results: [{ status, errors: messages.map(message => ({ message })) }] }] });
const report = (specs: ReturnType<typeof spec>[], errors: { message: string }[] = []) => ({ suites: [{ specs }], errors });

describe('what the app-ui job runs again after a failed run', () => {
  it('runs again a test that only ran out of time, and none that passed', () => {
    const slow = [spec(1, 'timedOut', 'Test timeout of 30000ms exceeded.'), spec(2, 'failed', 'Timeout: 10000ms'), spec(3, 'passed')];
    expect(sorted(report(slow))).toEqual({ timedOut: ['app/home.spec.ts:1', 'app/home.spec.ts:2'], failed: [] });
  });

  it('fails a test that failed any other way, a timeout beside it included', () => {
    const { timedOut, failed } = sorted(report([spec(1, 'failed', 'Timeout: 10000ms', 'errors on the page')]));
    expect(timedOut).toEqual([]);
    expect(failed).toHaveLength(1);
  });

  it('fails an error outside any test, even when the only failed test ran out of time', () => {
    const { failed } = sorted(report([spec(1, 'timedOut', 'Test timeout of 30000ms exceeded.')], [{ message: 'worker process exited unexpectedly' }]));
    expect(failed).toEqual(['outside any test  worker process exited unexpectedly']);
  });
});
