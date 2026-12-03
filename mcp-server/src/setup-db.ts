import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`
  CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    amount NUMERIC(10,2) NOT NULL,
    category TEXT NOT NULL,
    note TEXT,
    spent_on DATE NOT NULL
  )
`);

const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM expenses");

if (rows[0].n === 0) {
  await pool.query(`
    INSERT INTO expenses (amount, category, note, spent_on) VALUES
    (250,  'food',      'Canteen lunch',        '2026-12-01'),
    (120,  'transport', 'Bus pass top-up',      '2026-12-01'),
    (499,  'study',     'Online course',        '2026-12-02'),
    (180,  'food',      'Dinner with friends',  '2026-12-02'),
    (60,   'food',      'Tea and snacks',       '2026-12-03'),
    (900,  'shopping',  'T-shirt',              '2026-11-28'),
    (300,  'food',      'Pizza',                '2026-11-25'),
    (150,  'transport', 'Auto rides',           '2026-11-20'),
    (799,  'study',     'Book',                 '2026-11-15'),
    (220,  'food',      'Biryani',              '2026-11-10')
  `);
  console.log("Sample expenses added");
} else {
  console.log("Table already has data");
}

await pool.end();