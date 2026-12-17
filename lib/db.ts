import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL не задана. Добавьте её в .env.local.");

export const sql = neon(connectionString);
let schemaPromise: Promise<void> | null = null;

export async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS bookings (
          id TEXT PRIMARY KEY, full_name TEXT NOT NULL, phone TEXT NOT NULL,
          email TEXT NOT NULL, car TEXT NOT NULL, car_id INTEGER NOT NULL,
          car_brand TEXT NOT NULL, car_model TEXT NOT NULL, car_image TEXT NOT NULL DEFAULT '',
          price_per_day INTEGER NOT NULL, start_date DATE NOT NULL, end_date DATE NOT NULL,
          days INTEGER NOT NULL, total INTEGER NOT NULL, comment TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'Ожидает', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((error) => { schemaPromise = null; throw error; });
  }
  await schemaPromise;
}
