import { vi } from 'vitest';

const encode = (text) => Buffer.from(text).toString('base64');

const reply = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers });

// Replaces fetch, so tests never use the network or GitHub's request limit.
export function fakeGithub(overrides = {}) {
  const routes = {
    '': () =>
      reply(200, {
        full_name: 'demo/app',
        html_url: 'https://github.com/demo/app',
        description: 'A demo app',
        default_branch: 'main',
        license: null,
        private: false,
      }),
    '/git/trees/main': () =>
      reply(200, {
        truncated: false,
        tree: [
          { path: 'src', type: 'tree' },
          { path: '.gitignore', type: 'blob' },
          { path: 'package.json', type: 'blob', sha: 'abc' },
        ],
      }),
    '/commits': () => reply(200, [{}, {}]),
    '/readme': () => reply(200, { content: encode('# Demo\n## Installation') }),
    '/git/blobs/abc': () =>
      reply(200, { content: encode('{"scripts":{"test":"vitest"}}') }),
    ...overrides,
  };

  const fetchMock = vi.fn(async (address) => {
    const { pathname } = new URL(address);
    return routes[pathname.replace('/repos/demo/app', '')]();
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export { reply };
