import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { validateEnv } from '../config/env.schema.js';
import { createDatabaseOptions } from './database.options.js';

const env = validateEnv(process.env);

export default new DataSource(createDatabaseOptions(env.DATABASE_URL));
