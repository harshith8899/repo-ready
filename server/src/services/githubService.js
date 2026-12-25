import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const API_URL = 'https://api.github.com';
const TIMEOUT_MS = 10_000;
const COMMITS_TO_READ = 5;
const MAX_PACKAGE_FILES = 3;
const MAX_README_LENGTH = 100_000;

function rateLimitError(response) {
  const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
  const minutes = Math.max(1, Math.ceil((reset - Date.now()) / 60_000));
  const wait = reset
    ? `Try again in about ${minutes} min.`
    : 'Try again in a few minutes.';
  return new AppError(429, `GitHub's request limit was reached. ${wait}`);
}

async function githubRequest(path) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'repo-ready',
  };
  if (env.githubToken) headers.Authorization = `Bearer ${env.githubToken}`;

  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return { status: response.status, data: await response.json() };

    const limitUsedUp = response.headers.get('x-ratelimit-remaining') === '0';
    if (response.status === 429 || (response.status === 403 && limitUsedUp)) {
      throw rateLimitError(response);
    }
    if (response.status === 401) {
      throw new AppError(502, 'GitHub rejected the token in server/.env.');
    }
    return { status: response.status, data: null };
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error.name === 'TimeoutError') {
      throw new AppError(504, 'GitHub took too long to respond. Try again.');
    }
    throw new AppError(502, 'Could not reach GitHub. Check your connection.');
  }
}

function requireData({ status, data }) {
  if (status === 409) {
    throw new AppError(422, 'This repo is empty, so there is nothing to scan.');
  }
  if (!data) {
    throw new AppError(502, `GitHub returned an unexpected error (${status}).`);
  }
  return data;
}

const decodeBase64 = (content) => Buffer.from(content, 'base64').toString('utf8');

async function readPackageJson(repoPath, sha) {
  const { data } = await githubRequest(`${repoPath}/git/blobs/${sha}`);
  try {
    return data && JSON.parse(decodeBase64(data.content));
  } catch {
    return null; // A broken package.json should not stop the whole scan.
  }
}

// Collects everything the rules need, so the rules never call GitHub.
export async function fetchRepoSnapshot({ owner, repo }) {
  const repoPath = `/repos/${owner}/${repo}`;
  const repoResponse = await githubRequest(repoPath);
  if (repoResponse.status === 404 || repoResponse.data?.private) {
    throw new AppError(404, 'Repo not found. It may be private or misspelled.');
  }
  const details = requireData(repoResponse);

  const branch = encodeURIComponent(details.default_branch);
  const [treeResponse, commitsResponse, readmeResponse] = await Promise.all([
    githubRequest(`${repoPath}/git/trees/${branch}?recursive=1`),
    githubRequest(`${repoPath}/commits?per_page=${COMMITS_TO_READ}`),
    githubRequest(`${repoPath}/readme`),
  ]);
  const tree = requireData(treeResponse);
  const commits = requireData(commitsResponse);
  // A 404 here only means that the repo has no README.
  const readme =
    readmeResponse.status === 404 ? null : requireData(readmeResponse);

  const files = tree.tree.filter((item) => item.type === 'blob');
  const depth = (file) => file.path.split('/').length;
  const packageFiles = files
    .filter(({ path }) => /(^|\/)package\.json$/.test(path))
    .filter(({ path }) => !path.includes('node_modules/'))
    .sort((a, b) => depth(a) - depth(b))
    .slice(0, MAX_PACKAGE_FILES);
  const packageJsons = await Promise.all(
    packageFiles.map((file) => readPackageJson(repoPath, file.sha)),
  );

  return {
    repoFullName: details.full_name,
    repoUrl: details.html_url,
    description: details.description ?? '',
    hasLicense: Boolean(details.license),
    paths: files.map((file) => file.path),
    fileListIncomplete: Boolean(tree.truncated),
    commitCount: commits.length,
    readme: readme
      ? decodeBase64(readme.content).slice(0, MAX_README_LENGTH)
      : '',
    packageJsons,
  };
}
