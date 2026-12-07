import bcrypt from 'bcrypt';
import pool from './pool.js';

const SQL = `
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL
);

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  done BOOLEAN NOT NULL DEFAULT false,
  user_id INTEGER NOT NULL REFERENCES users(id)
);
`;

async function main() {
  console.log('seeding...');
  await pool.query(SQL);

  const passwordHash = await bcrypt.hash('password123', 10);
  await pool.query(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2)',
    ['pepe', passwordHash]
  );
  console.log('done');
}

main();
