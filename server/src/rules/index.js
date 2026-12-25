import { basicsRules } from './basicsRules.js';
import { readmeRules } from './readmeRules.js';
import { safetyRules } from './safetyRules.js';
import { setupRules } from './setupRules.js';
import { testRules } from './testRules.js';

// The points of all rules add up to 100, so the total is the score.
export const rules = [
  ...readmeRules,
  ...safetyRules,
  ...testRules,
  ...setupRules,
  ...basicsRules,
];

export function scoreRepo(snapshot) {
  const results = rules.map(({ check, ...details }) => ({
    ...details,
    passed: Boolean(check(snapshot)),
  }));
  const score = results
    .filter((result) => result.passed)
    .reduce((total, result) => total + result.points, 0);

  return { score, results };
}
