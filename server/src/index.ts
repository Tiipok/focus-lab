import express from 'express';
import cors from 'cors';
import usersRouter from './routes/users';
import sessionsRouter from './routes/sessions';
import trialsRouter from './routes/trials';
import leaderboardRouter from './routes/leaderboard';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/users', usersRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/trials', trialsRouter);
app.use('/api/leaderboard', leaderboardRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
