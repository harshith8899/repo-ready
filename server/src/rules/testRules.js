import { hasFileNamed } from './helpers.js';

const CODE = '(js|jsx|ts|tsx|mjs|cjs|py|go|java|kt|rb|php|cs|rs)';
const TEST_FILE_PATTERNS = [
  new RegExp(`(^|/)(__tests__|tests?|spec)/.+\\.${CODE}$`, 'i'),
  new RegExp(`(^|/|\\.)(test|spec)\\.${CODE}$`, 'i'),
  /(^|\/)test_[^/]+\.py$/i,
  /_test\.(go|py)$/i,
  /Tests?\.(java|kt|cs)$/,
];

// These tools have one standard test command, such as "go test" or "pytest".
const STANDARD_TEST_TOOLS = [
  'pytest.ini',
  'tox.ini',
  'go.mod',
  'cargo.toml',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
];

const isTestFile = (path) =>
  !path.includes('node_modules/') &&
  TEST_FILE_PATTERNS.some((pattern) => pattern.test(path));

// "npm init" adds a test script that only prints an error, so ignore it.
const hasRealTestScript = (packageJson) => {
  const script = packageJson?.scripts?.test;
  return typeof script === 'string' && !script.includes('no test specified');
};

export const testRules = [
  {
    id: 'test-files',
    area: 'Tests',
    label: 'Has test files',
    points: 12,
    fix: 'Add tests for the most important feature first.',
    check: ({ paths }) => paths.some(isTestFile),
  },
  {
    id: 'test-command',
    area: 'Tests',
    label: 'Has a test command',
    points: 8,
    fix: 'Add a "test" script to package.json so anyone can run the tests.',
    check: ({ paths, packageJsons }) =>
      packageJsons.some(hasRealTestScript) ||
      hasFileNamed(paths, STANDARD_TEST_TOOLS),
  },
];
