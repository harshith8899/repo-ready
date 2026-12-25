import { describe, expect, it } from 'vitest';
import { parseRepoUrl } from '../src/utils/parseRepoUrl.js';

describe('parseRepoUrl', () => {
  it.each([
    'https://github.com/user/my.project',
    'github.com/user/my.project',
    ' https://www.github.com/user/my.project.git ',
    'https://github.com/user/my.project/tree/main?tab=readme#top',
  ])('accepts %s', (link) => {
    expect(parseRepoUrl(link)).toEqual({ owner: 'user', repo: 'my.project' });
  });

  it.each([
    undefined,
    { $ne: '' },
    '',
    'hello',
    'https://github.com/user',
    'https://gitlab.com/user/project',
    'https://github.com.evil.com/user/project',
    'https://github.com@localhost/user/project',
    'http://localhost:27017/user/project',
    'https://github.com/user/pro%2Fject',
  ])('rejects %s', (link) => {
    expect(() => parseRepoUrl(link)).toThrow('Enter a GitHub repo link');
  });
});
