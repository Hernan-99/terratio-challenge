import { registerAs } from '@nestjs/config';
import { validateEnv } from './env.schema.js';

export const appConfig = registerAs('application', () => {
  const env = validateEnv(process.env);

  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    host: env.HOST,
    corsOrigin: env.CORS_ORIGIN,
    uploadDir: env.UPLOAD_DIR,
  };
});
