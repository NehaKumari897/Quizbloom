import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Submit quiz attempt
router.post('/', authenticate, (req, res) => {
  const { topic_id, mode, answers, score, total, time_taken } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO quiz_attempts (id, user_id, topic_id, mode, answers, score, total, time_taken) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, req.user.id, topic_id, mode, JSON.stringify(answers), score, total, time_taken || 0);
  res.status(201).json({ id, score, total });
});

// Get user's attempts history
router.get('/history', authenticate, (req, res) => {
  const attempts = db.prepare(`
    SELECT a.*, t.title as topic_title FROM quiz_attempts a 
    JOIN topics t ON a.topic_id = t.id 
    WHERE a.user_id = ? ORDER BY a.completed_at DESC LIMIT 20
  `).all(req.user.id);
  res.json(attempts.map(a => ({ ...a, answers: JSON.parse(a.answers) })));
});

// Get leaderboard
router.get('/leaderboard', authenticate, (req, res) => {
  const rows = db.prepare(`
    SELECT u.name, u.id, COUNT(a.id) as attempts, AVG(CAST(a.score AS FLOAT)/a.total*100) as avg_score
    FROM quiz_attempts a JOIN users u ON a.user_id = u.id
    GROUP BY u.id ORDER BY avg_score DESC LIMIT 10
  `).all();
  res.json(rows);
});

export default router;
