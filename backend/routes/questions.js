import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import { authenticate, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Get questions by topic
// ✅ FIX: Agar topic ke direct questions 0 hain, toh uske children ke questions fetch karo
router.get('/topic/:topicId', authenticate, (req, res) => {
  const { topicId } = req.params;

  // Pehle direct questions try karo
  let questions = db.prepare('SELECT * FROM questions WHERE topic_id = ? ORDER BY order_index').all(topicId);

  // Agar 0 questions hain — check karo koi children hain kya (e.g. Forest Management → Week 1-12)
  if (questions.length === 0) {
    const children = db.prepare('SELECT id FROM topics WHERE parent_id = ?').all(topicId);
    if (children.length > 0) {
      // Saare children ke questions fetch karo
      const childIds = children.map(c => c.id);
      const placeholders = childIds.map(() => '?').join(',');
      questions = db.prepare(
        `SELECT q.*, t.title as topic_title FROM questions q 
         JOIN topics t ON q.topic_id = t.id 
         WHERE q.topic_id IN (${placeholders}) 
         ORDER BY t.week_number, q.order_index`
      ).all(...childIds);
    }
  }

  res.json(questions.map(q => ({ ...q, options: JSON.parse(q.options) })));
});

// Get ALL questions (for "All Quiz")
router.get('/all', authenticate, (req, res) => {
  const questions = db.prepare(
    'SELECT q.*, t.title as topic_title FROM questions q JOIN topics t ON q.topic_id = t.id ORDER BY RANDOM() LIMIT 50'
  ).all();
  res.json(questions.map(q => ({ ...q, options: JSON.parse(q.options) })));
});

// Add question (admin)
router.post('/', authenticate, adminOnly, (req, res) => {
  const { topic_id, question, options, correct_answer, explanation, difficulty } = req.body;
  if (!topic_id || !question || !options || correct_answer === undefined)
    return res.status(400).json({ error: 'Missing required fields' });
  const id = uuidv4();
  db.prepare('INSERT INTO questions (id, topic_id, question, options, correct_answer, explanation, difficulty, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, topic_id, question, JSON.stringify(options), correct_answer, explanation || '', difficulty || 'medium', req.user.id);
  res.status(201).json({ id, topic_id, question, options, correct_answer, explanation, difficulty });
});

// Update question (admin)
router.put('/:id', authenticate, adminOnly, (req, res) => {
  const { question, options, correct_answer, explanation, difficulty } = req.body;
  db.prepare('UPDATE questions SET question=?, options=?, correct_answer=?, explanation=?, difficulty=? WHERE id=?')
    .run(question, JSON.stringify(options), correct_answer, explanation, difficulty, req.params.id);
  res.json({ success: true });
});

// Delete question (admin)
router.delete('/:id', authenticate, adminOnly, (req, res) => {
  db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;