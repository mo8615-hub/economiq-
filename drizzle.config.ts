import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// Migrations use a direct connection when one is provided (Neon's Vercel integration sets DATABASE_URL_UNPOOLED);
// the app itself uses the pooled DATABASE_URL.
export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: (process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL)! },
});
