const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// 🔹 Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "todouser",
  password: process.env.DB_PASSWORD || "todopassword",
  database: process.env.DB_NAME || "tododb",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 🔹 Initialize DB (with retry)
function initializeDatabase() {
  pool.getConnection((err, connection) => {
    if (err) {
      console.log('MySQL not ready, retrying in 3s...');
      setTimeout(initializeDatabase, 3000);
      return;
    }

    console.log('✅ Connected to MySQL via Pool!');

    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS todos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    connection.query(createTableQuery, (queryErr) => {
      connection.release(); // release once after queries

      if (queryErr) {
        console.error('Error creating table:', queryErr.message);
      } else {
        console.log('Todos table ready.');
      }
    });
  });
}

initializeDatabase();

// 🔹 Routes

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// GET all todos
app.get('/api/todos', (req, res) => {
  pool.query('SELECT * FROM todos ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// GET single todo
app.get('/api/todos/:id', (req, res) => {
  pool.query('SELECT * FROM todos WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Todo not found' });
    res.json(results[0]);
  });
});

// CREATE todo
app.post('/api/todos', (req, res) => {
  const { title } = req.body;
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  pool.query(
    'INSERT INTO todos (title) VALUES (?)',
    [title.trim()],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: result.insertId,
        title: title.trim(),
        completed: false
      });
    }
  );
});

// UPDATE todo
app.put('/api/todos/:id', (req, res) => {
  const { title, completed } = req.body;
  const id = req.params.id;
  pool.query(
    `UPDATE todos SET title = ?, completed = ? WHERE id = ?`,
    [title || null, completed !== undefined ? completed : null,id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Todo not found' });
      }
      res.json({ message: 'Todo updated' });
    }
  );
});

// DELETE todo
app.delete('/api/todos/:id', (req, res) => {
  pool.query('DELETE FROM todos WHERE id = ?', [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    res.json({ message: 'Todo deleted' });
  });
});

// 🔹 Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});