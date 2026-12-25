import { AppError } from './AppError.js';

const OWNER_PATTERN = /^[a-z\d](?:[a-z\d-]{0,38})$/i;
const REPO_PATTERN = /^[\w.-]{1,100}$/;

// Only the owner and repo names leave this function. The server never calls
// the address the user typed, so it cannot be pointed at another host.
export function parseRepoUrl(input) {
  const invalid = new AppError(
    400,
    'Enter a GitHub repo link such as https://github.com/user/project',
  );

  if (typeof input !== 'string' || !input.trim()) throw invalid;

  const text = input.trim();
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    throw invalid;
  }

  if (!['github.com', 'www.github.com'].includes(url.hostname)) throw invalid;

  const [owner = '', rawRepo = ''] = url.pathname.split('/').filter(Boolean);
  const repo = rawRepo.replace(/\.git$/i, '');
  const isDotName = repo === '.' || repo === '..';

  if (!OWNER_PATTERN.test(owner) || !REPO_PATTERN.test(repo) || isDotName) {
    throw invalid;
  }
  return { owner, repo };
}
