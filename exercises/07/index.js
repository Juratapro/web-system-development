import 'dotenv/config';
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const app = express();

const requestLogger = (request, response, next) => {
  console.log('Method:', request.method);
  console.log('Path:  ', request.path);
  console.log('---');
  next();
};

app.use(express.json());
app.use(requestLogger);

const users = [];

const userSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(8),
});

app.post('/signup', async (request, response) => {
  const result = userSchema.safeParse(request.body);

  if (result.error) {
    return response.status(400).json({ error: 'username needs 3 characters and password 8' });
  }

  const { username, password } = result.data;

  const existing = users.find((user) => user.username === username);

  if (existing) {
    return response.status(409).json({ error: 'username already taken' });
  }

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const user = {
    id: users.length + 1,
    username,
    passwordHash,
  };

  users.push(user);

  response.status(201).json({ id: user.id, username: user.username });
});

app.post('/login', async (request, response) => {
  const { username, password } = request.body || {};

  const user = users.find((user) => user.username === username);

  if (!user) {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  const passwordCorrect = await bcrypt.compare(String(password), user.passwordHash);

  if (!passwordCorrect) {
    return response.status(401).json({ error: 'invalid username or password' });
  }

  const userForToken = {
    id: user.id,
    username: user.username,
  };

  const token = jwt.sign(userForToken, process.env.SECRET, { expiresIn: 60 * 60 });

  response.status(200).json({ token, username: user.username });
});

const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization');

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return response.status(401).json({ error: 'token missing' });
  }

  const token = authorization.replace('Bearer ', '');

  try {
    request.user = jwt.verify(token, process.env.SECRET);
  } catch (error) {
    return response.status(401).json({ error: 'token invalid' });
  }

  next();
};

app.get('/profile', tokenExtractor, (request, response) => {
  const user = users.find((user) => user.id === request.user.id);

  if (!user) {
    return response.status(401).json({ error: 'token invalid' });
  }

  response.status(200).json({ id: user.id, username: user.username });
});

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

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
