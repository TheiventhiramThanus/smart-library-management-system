import { config } from "dotenv";
config({ path: '.env', override: true });

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not defined');
}

const queryClient = postgres(connectionString, {
  prepare: false,
  idle_timeout: 20,
  max: 3,
});
export const db = drizzle(queryClient, { schema });
