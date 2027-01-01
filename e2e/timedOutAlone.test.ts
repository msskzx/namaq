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

  it('runs again a test whose page was still busy at the end, which cuts off the checks after it too (#2335)', () => {
    const waited = 'Error: expect(locator).toBeVisible() failed\n\nTimeout: 10000ms\nError: element(s) not found';
    const cutOff = ['Tearing down "noNestedButtons" exceeded the test timeout of 30000ms.', 'Error: locator.evaluateAll: Test ended.\n\n   at app/fixtures.ts:52'];
    expect(sorted(report([spec(1, 'failed', waited, ...cutOff)]))).toEqual({ timedOut: ['app/home.spec.ts:1'], failed: [] });
    expect(sorted(report([spec(1, 'failed', waited, ...cutOff, 'errors on the page')])).failed).toHaveLength(1);
  });

  it('fails a call nobody awaited, which also says "Test ended."', () => {
    expect(sorted(report([spec(1, 'failed', 'Error: locator.click: Test ended.')]))).toEqual({ timedOut: [], failed: ['app/home.spec.ts:1  Error: locator.click: Test ended.'] });
  });

  it('fails a test that failed any other way, a timeout beside it included', () => {
    const { timedOut, failed } = sorted(report([spec(1, 'failed', 'Timeout: 10000ms', 'errors on the page')]));
    expect(timedOut).toEqual([]);
    expect(failed).toHaveLength(1);
  });

  it('fails an error outside any test, even when the only failed test ran out of time', () => {
    const { failed } = sorted(report([spec(1, 'timedOut', 'Test timeout of 30000ms exceeded.')], [{ message: 'Error: teardown threw' }]));
    expect(failed).toEqual(['outside any test  Error: teardown threw']);
  });
});
