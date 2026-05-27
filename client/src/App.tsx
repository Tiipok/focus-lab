import { Routes, Route, Navigate } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import { Home } from './routes/Home';
import { ModeSelect } from './routes/ModeSelect';
import { Session } from './routes/Session';
import { Results } from './routes/Results';
import { Leaderboard } from './routes/Leaderboard';
import { History } from './routes/History';

export default function App() {
  return (
    <GameProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/modes" element={<ModeSelect />} />
        <Route path="/session/:modeId" element={<Session />} />
        <Route path="/results" element={<Results />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/history" element={<History />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </GameProvider>
  );
}
