import express from 'express';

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

let books = [
  { id: 1, title: 'Don Quijote de la Mancha', author: 'Miguel de Cervantes' },
  { id: 2, title: 'Cien años de soledad', author: 'Gabriel García Márquez' },
  { id: 3, title: 'La sombra del viento', author: 'Carlos Ruiz Zafón' },
];

app.get('/books', (request, response) => {
  response.json(books);
});

app.get('/books/:id', (request, response) => {
  const id = Number(request.params.id);
  const book = books.find((book) => book.id === id);

  if (book) {
    response.json(book);
  } else {
    response.status(404).json({ error: 'book not found' });
  }
});

app.post('/books', (request, response) => {
  const body = request.body;

  if (!body || !body.title || !body.author) {
    return response.status(400).json({ error: 'title and author are required' });
  }

  const maxId = books.length > 0 ? Math.max(...books.map((book) => book.id)) : 0;

  const book = {
    id: maxId + 1,
    title: body.title,
    author: body.author,
  };

  books = books.concat(book);
  response.status(201).json(book);
});

app.delete('/books/:id', (request, response) => {
  const id = Number(request.params.id);
  const book = books.find((book) => book.id === id);

  if (!book) {
    return response.status(404).json({ error: 'book not found' });
  }

  books = books.filter((book) => book.id !== id);
  response.status(204).end();
});

const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' });
};

app.use(unknownEndpoint);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
