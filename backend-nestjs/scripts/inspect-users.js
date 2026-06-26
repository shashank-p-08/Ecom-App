const { Client } = require('pg');
const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
(async () => {
  await client.connect();
  const res = await client.query(`SELECT column_name, is_nullable, data_type, character_maximum_length FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position`);
  console.log('COLUMNS', res.rows);
  const rows = await client.query('SELECT * FROM users ORDER BY id DESC LIMIT 5');
  console.log('LAST USERS', rows.rows);
  await client.end();
})().catch((err) => { console.error(err); process.exit(1); });
