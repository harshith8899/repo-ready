import { fileName, hasFileNamed } from './helpers.js';

const ENV_FILE = /^\.env(\..+)?$|\.env$/i;
const ENV_TEMPLATE = /\.(example|sample|template|dist)$|^(example|sample|template)\.env$/i;

const isSecretEnvFile = (path) => {
  const name = fileName(path);
  return ENV_FILE.test(name) && !ENV_TEMPLATE.test(name);
};

export const safetyRules = [
  {
    id: 'no-env-file',
    area: 'Safety',
    label: 'No .env file is committed',
    points: 15,
    fix: 'Remove the .env file from Git and replace every secret it contained. Old commits still show them.',
    check: ({ paths }) => !paths.some(isSecretEnvFile),
  },
  {
    id: 'gitignore',
    area: 'Safety',
    label: 'Has a .gitignore',
    points: 5,
    fix: 'Add a .gitignore that lists dependencies, build output and .env files.',
    check: ({ paths }) => hasFileNamed(paths, ['.gitignore']),
  },
];
