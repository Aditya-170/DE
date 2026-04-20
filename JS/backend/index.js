const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Create a Connection Pool instead of a single connection
// This handles retries and "too many connections" internally
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10, // Limits the number of connections
  queueLimit: 0
});

// 2. Simple logic to check connection and create table
function initializeDatabase() {
  pool.getConnection((err, connection) => {
    if (err) {
      console.log('MySQL not ready yet, waiting 3s...');
      setTimeout(initializeDatabase, 3000);
      return;
    }

    console.log('✅ Connected to MySQL via Pool!');
    
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100)
      )
    `;
    connection.query(createTableQuery, (queryErr) => {
      // connection.release(); // Always release the connection back to the pool
      if (queryErr) console.error('Error creating table:', queryErr.message);
      else console.log('Table "users" is ready.');
    });
    const createTableQuery1 = `
      CREATE TABLE IF NOT EXISTS form (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100)
      )
    `;
    connection.query(createTableQuery1, (queryErr) => {
      connection.release(); // Always release the connection back to the pool
      if (queryErr) console.error('Error creating table:', queryErr.message);
      else console.log('Table "form" is ready.');
    });
  });
}

initializeDatabase();

// 3. Updated Routes to use pool.query
app.get('/users', (req, res) => {
  pool.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/users', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  pool.query('INSERT INTO users (name) VALUES (?)', [name], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, name });
  });
});
app.get('/form/users', (req, res) => {
  pool.query('SELECT * FROM form', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/form/users', (req, res) => {
  const { name,email } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name  and email is required" });

  pool.query('INSERT INTO form (name , email) VALUES (?,?)', [name ,email], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, name , email });
  });
});
const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));