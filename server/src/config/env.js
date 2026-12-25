import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Resolve server/.env from this file, so it works from any folder.
dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
  quiet: true,
});

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI?.trim(),
  githubToken: process.env.GITHUB_TOKEN?.trim(),
};
