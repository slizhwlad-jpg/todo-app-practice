/*
 * server.js — сервер To-Do List на Express.js з шаблонізатором Pug.
 * Практична робота 5. Запуск: node server.js
 */

const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// --- Налаштування шаблонізатора Pug ---
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// --- Парсинг тіла JSON-запитів (обов'язково для POST і PUT) ---
app.use(express.json());

// --- Сховище даних: імітація бази даних у пам'яті ---
let tasks = [
  { id: 1, title: 'Прочитати документацію Express', completed: true },
  { id: 2, title: 'Налаштувати шаблонізатор Pug', completed: true },
  { id: 3, title: 'Реалізувати CRUD для списку справ', completed: false }
];
let nextId = 4;

/* =======================  API-маршрути  ======================= */

// READ ALL — повернути весь список задач
app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

// CREATE — створити нову задачу
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;

  // Перевірка вхідних даних: без назви задачу створювати немає сенсу.
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Поле title є обов\'язковим' });
  }

  const task = { id: nextId++, title: title.trim(), completed: false };
  tasks.push(task);

  res.status(201).json(task);
});

// UPDATE STATUS — перемкнути статус виконання задачі
app.put('/api/tasks/:id', (req, res) => {
  // req.params повертає рядок, тому переводимо в число.
  const id = Number(req.params.id);
  const task = tasks.find((item) => item.id === id);

  if (!task) {
    return res.status(404).json({ error: `Задачу з id ${id} не знайдено` });
  }

  task.completed = !task.completed;
  res.status(200).json(task);
});

// DELETE — видалити задачу
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((item) => item.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Задачу з id ${id} не знайдено` });
  }

  tasks.splice(index, 1);
  // 204 No Content — успішно, але тіла відповіді немає.
  res.status(204).end();
});

/* =======================  Сторінки (Pug)  ======================= */

// Рендер списку задач: передаємо у шаблон поточний масив tasks
app.get('/tasks', (req, res) => {
  res.render('tasks', {
    title: 'Список справ',
    tasks: tasks,
    done: tasks.filter((t) => t.completed).length
  });
});

// З головної сторінки перенаправляємо на список
app.get('/', (req, res) => res.redirect('/tasks'));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Список справ: http://localhost:${PORT}/tasks`);
});
