import { describe, expect, it } from 'vitest';
import { compareScans } from '../src/utils/compareScans.js';

const scan = (score, results) => ({ score, results });

describe('compareScans', () => {
  it('puts a check that was failing before and passing now only in "fixed"', () => {
    const before = scan(50, [{ id: 'no-env-file', passed: false }]);
    const after = scan(60, [{ id: 'no-env-file', passed: true }]);
    const { fixed, broken, stillFailing } = compareScans(before, after);
    expect(fixed).toEqual([{ id: 'no-env-file', passed: true }]);
    expect(broken).toEqual([]);
    expect(stillFailing).toEqual([]);
  });

  it('puts a check that was passing before and failing now only in "broken"', () => {
    const before = scan(60, [{ id: 'test-files', passed: true }]);
    const after = scan(50, [{ id: 'test-files', passed: false }]);
    const { fixed, broken, stillFailing } = compareScans(before, after);
    expect(fixed).toEqual([]);
    expect(broken).toEqual([{ id: 'test-files', passed: false }]);
    expect(stillFailing).toEqual([]);
  });

  it('puts a check that failed both times only in "stillFailing"', () => {
    const before = scan(50, [{ id: 'test-command', passed: false }]);
    const after = scan(50, [{ id: 'test-command', passed: false }]);
    const { fixed, broken, stillFailing } = compareScans(before, after);
    expect(fixed).toEqual([]);
    expect(broken).toEqual([]);
    expect(stillFailing).toEqual([{ id: 'test-command', passed: false }]);
  });

  it('leaves a check that passed both times out of every list', () => {
    const before = scan(50, [{ id: 'readme-screenshot', passed: true }]);
    const after = scan(50, [{ id: 'readme-screenshot', passed: true }]);
    const { fixed, broken, stillFailing } = compareScans(before, after);
    expect(fixed).toEqual([]);
    expect(broken).toEqual([]);
    expect(stillFailing).toEqual([]);
  });

  it('leaves a check that only exists in the newer scan out of every list', () => {
    const before = scan(50, []);
    const after = scan(50, [{ id: 'new-check', passed: false }]);
    const { fixed, broken, stillFailing } = compareScans(before, after);
    expect(fixed).toEqual([]);
    expect(broken).toEqual([]);
    expect(stillFailing).toEqual([]);
  });

  it.each([
    [50, 70, 20],
    [70, 50, -20],
    [50, 50, 0],
  ])('scoreChange from %i to %i is %i', (beforeScore, afterScore, expected) => {
    const { scoreChange } = compareScans(scan(beforeScore, []), scan(afterScore, []));
    expect(scoreChange).toBe(expected);
  });
});
