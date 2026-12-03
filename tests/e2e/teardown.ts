import postgres from 'postgres';

/** Removes the throwaway students the suite created (all their data cascades). */
export default async function teardown() {
  const sql = postgres(process.env.DATABASE_URL ?? 'postgres://economiq:economiq_dev_pw@localhost:5432/economiq', { max: 1 });
  await sql`delete from users where email like 'e2e-%@example.com'`;
  await sql.end();
}
