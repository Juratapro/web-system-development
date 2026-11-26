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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
