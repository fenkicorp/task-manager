const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const STATUSES = ['todo', 'in_progress', 'done'];

router.use(requireAuth);

router.get('/', async (req, res) => {
  const result = await pool.query(
    'SELECT id, title, description, status, due_date, created_at, updated_at FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
    [req.userId]
  );
  res.json({ tasks: result.rows });
});

router.post('/', async (req, res) => {
  const { title, description, status, due_date } = req.body || {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });
  }

  const result = await pool.query(
    `INSERT INTO tasks (user_id, title, description, status, due_date)
     VALUES ($1, $2, $3, COALESCE($4, 'todo'), $5)
     RETURNING id, title, description, status, due_date, created_at, updated_at`,
    [req.userId, title.trim(), description ?? null, status ?? null, due_date ?? null]
  );
  res.status(201).json({ task: result.rows[0] });
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, status, due_date } = req.body || {};

  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    return res.status(400).json({ error: 'Title cannot be empty' });
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });
  }

  const result = await pool.query(
    `UPDATE tasks SET
       title = COALESCE($1, title),
       description = COALESCE($2, description),
       status = COALESCE($3, status),
       due_date = COALESCE($4, due_date),
       updated_at = now()
     WHERE id = $5 AND user_id = $6
     RETURNING id, title, description, status, due_date, created_at, updated_at`,
    [title?.trim() ?? null, description ?? null, status ?? null, due_date ?? null, id, req.userId]
  );

  if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
  res.json({ task: result.rows[0] });
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id', [id, req.userId]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
});

module.exports = router;
