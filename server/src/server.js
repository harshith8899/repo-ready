import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

try {
  await connectDatabase(env.mongoUri);
  createApp().listen(env.port, () => {
    console.log(`API running at http://localhost:${env.port}`);
  });
} catch (error) {
  console.error(`Could not start the server: ${error.message}`);
  process.exit(1);
}
