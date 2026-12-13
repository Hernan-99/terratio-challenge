import type { DataSourceOptions } from 'typeorm';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = dirname(currentFile);
const extension = extname(currentFile);

export function createDatabaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    entities: [
      join(currentDirectory, `../modules/**/*.entity${extension}`).replaceAll(
        '\\',
        '/',
      ),
    ],

    migrations: [
      join(currentDirectory, `migrations/*${extension}`).replaceAll('\\', '/'),
    ],

    synchronize: false,
    migrationsRun: false,
    logging: ['error'],
  };
}
