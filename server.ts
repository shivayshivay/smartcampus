/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * SQL SCHEMA (PostgreSQL):
 * 
 * CREATE TABLE profiles (
 *   id SERIAL PRIMARY KEY,
 *   uid VARCHAR(255) UNIQUE NOT NULL,
 *   name VARCHAR(255) NOT NULL,
 *   email VARCHAR(255) UNIQUE,
 *   phone_number VARCHAR(20) UNIQUE,
 *   mpin VARCHAR(255),
 *   role VARCHAR(20) DEFAULT 'student',
 *   approved BOOLEAN DEFAULT false,
 *   photo_url TEXT,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE TABLE notes (
 *   id SERIAL PRIMARY KEY,
 *   title VARCHAR(255) NOT NULL,
 *   teacher_name VARCHAR(255) NOT NULL,
 *   file_url TEXT NOT NULL,
 *   file_size VARCHAR(50),
 *   file_type VARCHAR(50),
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE TABLE messages (
 *   id SERIAL PRIMARY KEY,
 *   sender_id VARCHAR(255) NOT NULL,
 *   receiver_id VARCHAR(255),
 *   content TEXT NOT NULL,
 *   timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE TABLE attendance_sessions (
 *   id SERIAL PRIMARY KEY,
 *   faculty_id VARCHAR(255) NOT NULL,
 *   course_name VARCHAR(255) NOT NULL,
 *   date DATE NOT NULL,
 *   active BOOLEAN DEFAULT true,
 *   qr_code TEXT,
 *   created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE TABLE attendance_records (
 *   id SERIAL PRIMARY KEY,
 *   session_id INTEGER REFERENCES attendance_sessions(id),
 *   student_id VARCHAR(255) NOT NULL,
 *   timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE TABLE bus_locations (
 *   id SERIAL PRIMARY KEY,
 *   route_name VARCHAR(255) NOT NULL,
 *   lat DOUBLE PRECISION NOT NULL,
 *   lng DOUBLE PRECISION NOT NULL,
 *   eta VARCHAR(50),
 *   updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * CREATE TABLE books (
 *   id SERIAL PRIMARY KEY,
 *   title VARCHAR(255) NOT NULL,
 *   author VARCHAR(255) NOT NULL,
 *   available_copies INTEGER DEFAULT 1
 * );
 * 
 * CREATE TABLE issued_books (
 *   id SERIAL PRIMARY KEY,
 *   book_id INTEGER REFERENCES books(id),
 *   student_id VARCHAR(255) NOT NULL,
 *   due_date DATE NOT NULL,
 *   issued_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
 * );
 */

import express from "express";
import http from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import pg from "pg";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

// Database Pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

app.use(cors());
app.use(express.json());

// --- Middleware ---
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- API Routes ---

// Auth
app.post('/api/auth/register', async (req, res) => {
  const { name, phoneNumber, role, email } = req.body;
  try {
    // Check if this is the bootstrap admin
    const isBootstrapAdmin = email === 'suryagayathrysooryajith@gmail.com' || email === 'admin@gmail.com';
    const finalRole = isBootstrapAdmin ? 'admin' : role;
    const approved = isBootstrapAdmin;

    const result = await pool.query(
      'INSERT INTO profiles (uid, name, phone_number, role, approved, email) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [Math.random().toString(36).substring(7), name, phoneNumber, finalRole, approved, email]
    );
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login-mpin', async (req, res) => {
  const { phoneNumber, mpin } = req.body;
  try {
    const result = await pool.query('SELECT * FROM profiles WHERE phone_number = $1', [phoneNumber]);
    const user = result.rows[0];

    if (!user || !user.mpin || !bcrypt.compareSync(mpin, user.mpin)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.approved && user.email !== 'suryagayathrysooryajith@gmail.com' && user.email !== 'admin@gmail.com') {
      return res.status(403).json({ error: 'Account pending approval' });
    }

    const token = jwt.sign({ id: user.uid, role: user.role }, JWT_SECRET);
    res.json({ token, user });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/set-mpin', authenticateToken, async (req: any, res) => {
  const { mpin } = req.body;
  const hashedMpin = bcrypt.hashSync(mpin, 10);
  try {
    await pool.query('UPDATE profiles SET mpin = $1 WHERE uid = $2', [hashedMpin, req.user.id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/profile', authenticateToken, async (req: any, res) => {
  try {
    const result = await pool.query('SELECT * FROM profiles WHERE uid = $1', [req.user.id]);
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin
app.get('/api/admin/users', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    const result = await pool.query('SELECT * FROM profiles ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/pending-users', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  try {
    const result = await pool.query('SELECT * FROM profiles WHERE approved = false');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/approve-user', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { userId } = req.body;
  try {
    await pool.query('UPDATE profiles SET approved = true WHERE uid = $1', [userId]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Notes
app.get('/api/notes', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM notes ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/notes', authenticateToken, async (req: any, res) => {
  const { title, teacherName, fileUrl, fileSize, fileType } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO notes (title, teacher_name, file_url, file_size, file_type) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, teacherName, fileUrl, fileSize, fileType]
    );
    io.emit('note_created', result.rows[0]);
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Attendance
app.get('/api/attendance/sessions', authenticateToken, async (req: any, res) => {
  try {
    const result = await pool.query('SELECT * FROM attendance_sessions WHERE faculty_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/attendance/sessions', authenticateToken, async (req: any, res) => {
  const { courseName, date, qrCode } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO attendance_sessions (faculty_id, course_name, date, qr_code) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.id, courseName, date, qrCode]
    );
    res.json(result.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/attendance/mark', authenticateToken, async (req: any, res) => {
  const { sessionId } = req.body;
  try {
    // Check if session is active
    const sessionRes = await pool.query('SELECT * FROM attendance_sessions WHERE id = $1 AND active = true', [sessionId]);
    if (sessionRes.rows.length === 0) return res.status(400).json({ error: 'Session not active' });

    // Check if already marked
    const existing = await pool.query('SELECT * FROM attendance_records WHERE session_id = $1 AND student_id = $2', [sessionId, req.user.id]);
    if (existing.rows.length > 0) return res.status(400).json({ error: 'Already marked' });

    await pool.query('INSERT INTO attendance_records (session_id, student_id) VALUES ($1, $2)', [sessionId, req.user.id]);
    io.emit(`attendance_marked_${sessionId}`, { studentId: req.user.id });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Library
app.get('/api/library/books', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM books');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/library/issued', authenticateToken, async (req: any, res) => {
  try {
    const result = await pool.query(
      'SELECT ib.*, b.title, b.author FROM issued_books ib JOIN books b ON ib.book_id = b.id WHERE ib.student_id = $1',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Socket.io ---
io.on('connection', (socket) => {
  console.log('A user connected');

  socket.on('send_message', async (data) => {
    const { senderId, receiverId, content } = data;
    try {
      const result = await pool.query(
        'INSERT INTO messages (sender_id, receiver_id, content) VALUES ($1, $2, $3) RETURNING *',
        [senderId, receiverId, content]
      );
      io.emit('new_message', result.rows[0]);
    } catch (err) {
      console.error(err);
    }
  });

  socket.on('update_bus_location', async (data) => {
    const { routeName, lat, lng, eta } = data;
    try {
      await pool.query(
        'INSERT INTO bus_locations (route_name, lat, lng, eta) VALUES ($1, $2, $3, $4) ON CONFLICT (route_name) DO UPDATE SET lat = $2, lng = $3, eta = $4, updated_at = CURRENT_TIMESTAMP',
        [routeName, lat, lng, eta]
      );
      io.emit('bus_location_updated', { routeName, lat, lng, eta });
    } catch (err) {
      console.error(err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// --- Vite Middleware ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
