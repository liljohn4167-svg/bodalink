import 'dotenv/config';
import { initDb, query, closeDb } from './db';

async function main() {
  await initDb();
  const tables = ['ratings', 'messages', 'notifications', 'transactions', 'rides', 'wallets', 'riders', 'clients', 'users'];
  for (const t of tables) {
    await query(`DELETE FROM ${t}`);
  }
  console.log('Database reset (all rows removed). Run `npm run seed` to add sample data.');
  await closeDb();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
