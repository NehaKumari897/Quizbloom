import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';
import { authenticate, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Get all topics tree (3 levels: Subject → Week → Sub-topics)
router.get('/', authenticate, (req, res) => {
  const subjects = db.prepare('SELECT * FROM topics WHERE parent_id IS NULL ORDER BY order_index').all();
  const result = subjects.map(subject => {
    const weeks = db.prepare('SELECT * FROM topics WHERE parent_id = ? ORDER BY week_number, order_index').all(subject.id);
    const weeksWithChildren = weeks.map(week => {
      const subtopics = db.prepare('SELECT * FROM topics WHERE parent_id = ? ORDER BY order_index').all(week.id);
      return { ...week, children: subtopics };
    });
    return { ...subject, children: weeksWithChildren };
  });
  res.json(result);
});

// Get single topic
router.get('/:id', authenticate, (req, res) => {
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(req.params.id);
  if (!topic) return res.status(404).json({ error: 'Topic not found' });
  res.json(topic);
});

// Create topic (admin)
router.post('/', authenticate, adminOnly, (req, res) => {
  const { title, description, icon, color, week_number, parent_id, order_index } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const id = uuidv4();
  db.prepare('INSERT INTO topics (id, title, description, icon, color, week_number, parent_id, order_index, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id, title, description || '', icon || '📚', color || '#7c3aed', week_number || null, parent_id || null, order_index || 0, req.user.id);
  const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(id);
  res.status(201).json(topic);
});

// Update topic (admin)
router.put('/:id', authenticate, adminOnly, (req, res) => {
  const { title, description, icon, color, week_number, order_index } = req.body;
  db.prepare('UPDATE topics SET title=?, description=?, icon=?, color=?, week_number=?, order_index=? WHERE id=?')
    .run(title, description, icon, color, week_number, order_index, req.params.id);
  res.json({ success: true });
});

// Delete topic (admin)
router.delete('/:id', authenticate, adminOnly, (req, res) => {
  db.prepare('DELETE FROM questions WHERE topic_id = ?').run(req.params.id);
  db.prepare('DELETE FROM topics WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
