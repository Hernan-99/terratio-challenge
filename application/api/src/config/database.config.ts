import { registerAs } from '@nestjs/config';
import { validateEnv } from './env.schema.js';

export const databaseConfig = registerAs('database', () => {
  const env = validateEnv(process.env);

  return {
    url: env.DATABASE_URL,
  };
});
