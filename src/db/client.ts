import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export type BandWatchNeonDb = NeonHttpDatabase<typeof schema>;

let cachedUrl: string | null = null;
let cachedDb: BandWatchNeonDb | null = null;

export function getNeonDb(): BandWatchNeonDb {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error('DATABASE_URL is not configured.');
  }
  if (cachedDb && cachedUrl === url) {
    return cachedDb;
  }
  const sqlClient = neon(url);
  cachedDb = drizzle(sqlClient, { schema });
  cachedUrl = url;
  return cachedDb;
}
