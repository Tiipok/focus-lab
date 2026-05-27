import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const { session_id, trial_number, num_targets, num_distractors, speed, targets_correct, targets_total, reaction_time_ms } = req.body;
  if (!session_id || trial_number === undefined) {
    res.status(400).json({ error: 'session_id and trial_number required' });
    return;
  }
  const info = db.prepare(
    `INSERT INTO trials (session_id, trial_number, num_targets, num_distractors, speed, targets_correct, targets_total, reaction_time_ms)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(session_id, trial_number, num_targets ?? 0, num_distractors ?? 0, speed ?? 0, targets_correct ?? 0, targets_total ?? 0, reaction_time_ms ?? 0);
  res.json({ id: info.lastInsertRowid });
});

export default router;
