import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import pool from './db/pool.js';

const app = express();

const requestLogger = (request, response, next) => {
  console.log('Method:', request.method);
  console.log('Path:  ', request.path);
  console.log('---');
  next();
};

app.use(cors());
app.use(express.json());
app.use(requestLogger);

const userSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(8),
});

app.post('/api/users', async (request, response) => {
  const result = userSchema.safeParse(request.body);

  if (result.error) {
    return response.status(400).json({ error: 'username needs 3 characters and password 8' });
  }

  const { username, password } = result.data;

  const existing = await pool.query('SELECT * FROM users WHERE username = $1', [username]);

  if (existing.rows.length > 0) {
    return response.status(409).json({ error: 'username already taken' });
  }

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const insertResult = await pool.query(
    'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username',
    [username, passwordHash]
  );

  response.status(201).json(insertResult.rows[0]);
});

app.post('/api/login', async (request, response) => {
  const { username, password } = request.body;

  const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
  const user = result.rows[0];

  const passwordCorrect = user === undefined
    ? false
    : await bcrypt.compare(password, user.password_hash);

  if (!(user && passwordCorrect)) {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  const userForToken = {
    username: user.username,
    id: user.id,
  };

  const token = jwt.sign(userForToken, process.env.SECRET, { expiresIn: 60 * 60 });

  response.status(200).json({ token, username: user.username });
});

const checkToken = (request, response, next) => {
  const authorization = request.get('authorization');

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return response.status(401).json({ error: 'token missing' });
  }

  const token = authorization.replace('Bearer ', '');

  try {
    const decodedToken = jwt.verify(token, process.env.SECRET);
    request.userId = decodedToken.id;
    next();
  } catch (error) {
    return response.status(401).json({ error: 'token invalid' });
  }
};

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' });
};

app.use(unknownEndpoint);

const errorHandler = (error, request, response, next) => {
  console.log(error.message);

  if (error instanceof SyntaxError) {
    return response.status(400).json({ error: 'malformatted JSON' });
  }

  response.status(500).json({ error: 'something went wrong' });
};

app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
