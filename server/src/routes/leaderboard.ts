import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { mode, limit } = req.query;
  let query = `
    SELECT u.username, s.score, s.accuracy, s.mode, s.created_at,
           ROW_NUMBER() OVER (ORDER BY s.score DESC) as rank
    FROM sessions s
    JOIN users u ON u.id = s.user_id
  `;
  const params: any[] = [];
  if (mode) {
    query += ' WHERE s.mode = ?';
    params.push(mode);
  }
  query += ' ORDER BY s.score DESC LIMIT ?';
  params.push(Number(limit) || 50);
  res.json(db.prepare(query).all(...params));
});

export default router;
