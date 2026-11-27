const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
    host: process.env.DB_HOST || 'db',
    user: process.env.DB_USER || 'appuser',
    password: process.env.DB_PASSWORD || 'Password123!',
    database: process.env.DB_NAME || 'app_db',
    waitForConnections: true,
    connectionLimit: 10
});

const connectWithRetry = async () => {
    try {
        const connection = await db.getConnection();
        console.log('Connected to MariaDB container!');
        connection.release();
    } catch (err) {
        console.log('Waiting for database... retrying in 3s');
        setTimeout(connectWithRetry, 3000);
    }
};
connectWithRetry();

app.get('/api/health', (req, res) => res.status(200).json({ status: 'healthy', timestamp: new Date() }));

app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, name, created_at FROM users ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

app.post('/api/users', async (req, res) => {
    const { name } = req.body;
    if (!name || name.trim() === '') return res.status(400).json({ error: 'Name required' });
    try {
        const [result] = await db.query('INSERT INTO users (name) VALUES (?)', [name.trim()]);
        res.status(201).json({ id: result.insertId, name: name.trim() });
    } catch (err) {
        res.status(500).json({ error: 'Failed to save user' });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
        res.json({ message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

app.listen(3000, '0.0.0.0', () => console.log('Backend running on port 3000'));
