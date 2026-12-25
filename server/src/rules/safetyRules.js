import { fileName, hasFileNamed } from './helpers.js';

const ENV_FILE = /^\.env(\..+)?$|\.env$/i;
const ENV_TEMPLATE = /\.(example|sample|template|dist)$|^(example|sample|template)\.env$/i;

const isSecretEnvFile = (path) => {
  const name = fileName(path);
  return ENV_FILE.test(name) && !ENV_TEMPLATE.test(name);
};

const KEY_FILE = /^id_(rsa|dsa|ecdsa|ed25519)$|\.(pem|key|ppk|p12|pfx)$/i;
// Libraries often commit throwaway keys for their own tests.
const TEST_FOLDER = /(^|\/)(tests?|__tests__|spec|fixtures?|node_modules)\//i;

const isPrivateKeyFile = (path) =>
  KEY_FILE.test(fileName(path)) && !TEST_FOLDER.test(path);

export const safetyRules = [
  {
    id: 'no-env-file',
    area: 'Safety',
    label: 'No .env file is committed',
    points: 10,
    fix: 'Remove the .env file from Git and replace every secret it contained. Old commits still show them.',
    check: ({ paths }) => !paths.some(isSecretEnvFile),
  },
  {
    id: 'no-key-files',
    area: 'Safety',
    label: 'No private key files are committed',
    points: 5,
    fix: 'Remove key files such as id_rsa or .pem from Git, then create new keys. Old commits still contain them.',
    check: ({ paths }) => !paths.some(isPrivateKeyFile),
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
