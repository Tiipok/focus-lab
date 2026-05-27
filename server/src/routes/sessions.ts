import { Router, Request, Response } from 'express';
import db from '../db';
import { authRequired } from '../middleware/auth';

const router = Router();

router.post('/', authRequired, (req: Request, res: Response) => {
  const { mode, params, score, accuracy, duration_sec, trial_count } = req.body;
  if (!mode) {
    res.status(400).json({ error: 'mode required' });
    return;
  }
  const info = db.prepare(
    `INSERT INTO sessions (user_id, mode, params, score, accuracy, duration_sec, trial_count)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(req.user!.userId, mode, JSON.stringify(params || {}), score ?? 0, accuracy ?? 0, duration_sec ?? 0, trial_count ?? 0);
  res.json({ id: info.lastInsertRowid });
});

router.get('/', (req: Request, res: Response) => {
  const { username, limit } = req.query;
  let query = `
    SELECT s.*, u.username FROM sessions s
    JOIN users u ON u.id = s.user_id
  `;
  const params: any[] = [];
  if (username) {
    query += ' WHERE u.username = ?';
    params.push(username);
  }
  query += ' ORDER BY s.created_at DESC';
  if (limit) {
    query += ' LIMIT ?';
    params.push(Number(limit));
  }
  res.json(db.prepare(query).all(...params));
});

router.get('/:id', (req: Request, res: Response) => {
  const session = db.prepare(`
    SELECT s.*, u.username FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ?
  `).get(req.params.id) as any;
  if (!session) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }
  const trials = db.prepare('SELECT * FROM trials WHERE session_id = ? ORDER BY trial_number').all(req.params.id);
  res.json({ session, trials });
});

export default router;
