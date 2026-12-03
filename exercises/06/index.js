import express from 'express';
import pool from './db/pool.js';
import { bookSchema } from './db/bookSchema.js';

const app = express();

const requestLogger = (request, response, next) => {
  console.log('Method:', request.method);
  console.log('Path:  ', request.path);
  console.log('---');
  next();
};

app.use(express.json());
app.use(requestLogger);
app.use(express.static('public'));

app.get('/books', async (request, response) => {
  const result = await pool.query('SELECT * FROM books');
  response.json(result.rows);
});

app.get('/books/:id', async (request, response) => {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id > 2147483647) {
    return response.status(404).json({ error: 'book not found' });
  }

  const result = await pool.query('SELECT * FROM books WHERE id = $1', [id]);

  if (result.rows.length > 0) {
    response.json(result.rows[0]);
  } else {
    response.status(404).json({ error: 'book not found' });
  }
});

app.post('/books', async (request, response) => {
  const result = bookSchema.safeParse(request.body);

  if (result.error) {
    return response.status(400).json(result.error.issues);
  }

  const { title, author, year } = result.data;

  const insertResult = await pool.query(
    'INSERT INTO books (title, author, year) VALUES ($1, $2, $3) RETURNING *',
    [title, author, year]
  );

  response.status(201).json(insertResult.rows[0]);
});

app.delete('/books/:id', async (request, response) => {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id > 2147483647) {
    return response.status(404).json({ error: 'book not found' });
  }

  const result = await pool.query('DELETE FROM books WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    return response.status(404).json({ error: 'book not found' });
  }

  response.status(204).end();
});

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' });
};

app.use(unknownEndpoint);

const errorHandler = (error, request, response, next) => {
  if (error instanceof SyntaxError) {
    return response.status(400).json({ error: 'malformatted JSON' });
  }

  next(error);
};

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
