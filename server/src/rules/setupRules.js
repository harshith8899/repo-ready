import { hasFileNamed } from './helpers.js';

const DEPENDENCY_FILES = [
  'package.json',
  'requirements.txt',
  'pyproject.toml',
  'pipfile',
  'go.mod',
  'cargo.toml',
  'pom.xml',
  'build.gradle',
  'build.gradle.kts',
  'gemfile',
  'composer.json',
];

const LOCK_FILES = [
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'bun.lock',
  'bun.lockb',
  'poetry.lock',
  'uv.lock',
  'pipfile.lock',
  'go.sum',
  'cargo.lock',
  'gemfile.lock',
  'composer.lock',
];

export const setupRules = [
  {
    id: 'env-example',
    area: 'Setup',
    label: 'Has a .env.example',
    points: 5,
    fix: 'Add a .env.example that lists the settings needed, without real values.',
    check: ({ paths }) =>
      hasFileNamed(paths, ['.env.example', '.env.sample', '.env.template']),
  },
  {
    id: 'dependency-file',
    area: 'Setup',
    label: 'Lists its dependencies',
    points: 5,
    fix: 'Add a dependency file such as package.json or requirements.txt.',
    check: ({ paths }) => hasFileNamed(paths, DEPENDENCY_FILES),
  },
  {
    id: 'lock-file',
    area: 'Setup',
    label: 'Has a lock file',
    points: 5,
    fix: 'Commit the lock file so everyone installs the same versions.',
    check: ({ paths }) => hasFileNamed(paths, LOCK_FILES),
  },
];
