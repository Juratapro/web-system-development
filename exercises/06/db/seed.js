import pool from './pool.js';

const SQL = `
CREATE TABLE books (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  year INTEGER NOT NULL
);

INSERT INTO books (title, author, year)
VALUES
  ('Don Quijote de la Mancha', 'Miguel de Cervantes', 1605),
  ('Cien años de soledad', 'Gabriel García Márquez', 1967),
  ('La sombra del viento', 'Carlos Ruiz Zafón', 2001);
`;

async function main() {
  console.log('seeding...');
  await pool.query(SQL);
  console.log('done');
}

main();
