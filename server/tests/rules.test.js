import { describe, expect, it } from 'vitest';
import { rules, scoreRepo } from '../src/rules/index.js';

const emptySnapshot = {
  description: '',
  hasLicense: false,
  paths: [],
  commitCount: 0,
  readme: '',
  packageJsons: [],
};

const passes = (id, changes) =>
  scoreRepo({ ...emptySnapshot, ...changes }).results.find((r) => r.id === id)
    .passed;

describe('scoring', () => {
  it('has rules that add up to 100 points with unique ids', () => {
    expect(rules.reduce((sum, rule) => sum + rule.points, 0)).toBe(100);
    expect(new Set(rules.map((rule) => rule.id)).size).toBe(rules.length);
  });

  it('gives 100 to a repo that passes every rule', () => {
    const { score } = scoreRepo({
      description: 'A demo',
      hasLicense: true,
      commitCount: 5,
      readme: '# Demo\n## Installation\n## Usage\n![App](docs/app.png)',
      paths: ['.gitignore', '.env.example', 'package.json', 'package-lock.json', 'src/a.test.js'],
      packageJsons: [{ scripts: { test: 'vitest run' } }],
    });
    expect(score).toBe(100);
  });

  it('gives an empty project only the points for not leaking secrets', () => {
    expect(scoreRepo(emptySnapshot).score).toBe(15);
  });
});

describe('rules', () => {
  it.each([
    ['.env', false],
    ['server/.env', false],
    ['.env.production', false],
    ['.env.example', true],
    ['src/environment.js', true],
    ['backend.env', false],
    ['db.env', false],
    ['example.env', true],
    ['sample.env', true],
    ['template.env', true],
  ])('no-env-file: %s -> %s', (path, expected) => {
    expect(passes('no-env-file', { paths: [path] })).toBe(expected);
  });

  it.each([
    ['id_rsa', false],
    ['deploy/server.pem', false],
    ['certs/private.key', false],
    ['id_rsa.pub', true],
    ['src/keyboard.js', true],
    ['tests/fixtures/dummy.pem', true],
  ])('no-key-files: %s -> %s', (path, expected) => {
    expect(passes('no-key-files', { paths: [path] })).toBe(expected);
  });

  it.each([
    ['src/app.test.js', true],
    ['test.js', true],
    ['tests/test_app.py', true],
    ['pkg/app_test.go', true],
    ['tests/README.md', false],
    ['src/latest.js', false],
    ['node_modules/a/test/index.js', false],
  ])('test-files: %s -> %s', (path, expected) => {
    expect(passes('test-files', { paths: [path] })).toBe(expected);
  });

  it('ignores the placeholder test script from npm init', () => {
    const script = 'echo "Error: no test specified" && exit 1';
    expect(passes('test-command', { packageJsons: [{ scripts: { test: script } }] })).toBe(false);
    expect(passes('test-command', { packageJsons: [null] })).toBe(false);
  });

  it.each(['![](a', '![', '<img ', '# install'])(
    'handles a README that repeats %j without freezing',
    (text) => {
      const readme = text.repeat(100_000 / text.length);
      const start = performance.now();
      scoreRepo({ ...emptySnapshot, readme });
      expect(performance.now() - start).toBeLessThan(2000);
    },
  );

  it('does not count a badge as a screenshot', () => {
    const badge = '![build](https://img.shields.io/x.svg)';
    expect(passes('readme-screenshot', { readme: badge })).toBe(false);
    expect(passes('readme-screenshot', { readme: `${badge}\n<img width="9" src="a.png">` })).toBe(true);
  });

  it('does not count a GitHub Actions status badge as a screenshot', () => {
    const badge = '![CI](https://github.com/user/repo/actions/workflows/ci.yml/badge.svg)';
    expect(passes('readme-screenshot', { readme: badge })).toBe(false);
  });

  it('counts a real screenshot whose file name contains "badge" as a screenshot', () => {
    const readme = '![Shows the new notification badge](docs/notification-badge.png)';
    expect(passes('readme-screenshot', { readme })).toBe(true);
  });

  it.each(['go run ./cmd/app', 'cargo run --release', 'docker-compose up'])(
    'readme-run: recognizes %s',
    (command) => {
      expect(passes('readme-run', { readme: `\`${command}\`` })).toBe(true);
    },
  );
});
