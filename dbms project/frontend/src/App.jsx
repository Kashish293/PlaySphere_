import { Routes, Route } from 'react-router-dom';
import Landing from './components/Landing';
import Login from './components/Login';
import MainLayout from './components/MainLayout';
import History from './components/History';
import Players from './components/Players';
import Teams from './components/Teams';
import TeamDetails from './components/TeamDetails';
import Matches from './components/Matches';
import MatchDetails from './components/MatchDetails';
import PlayerStats from './components/PlayerStats';
import Leaderboard from './components/Leaderboard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      
      <Route path="/dashboard" element={<MainLayout />}>
        {/* The index route /dashboard maps to History */}
        <Route index element={<History />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="players" element={<Players />} />
        <Route path="teams" element={<Teams />} />
        <Route path="teams/:id" element={<TeamDetails />} />
        <Route path="matches" element={<Matches />} />
        <Route path="matches/:id" element={<MatchDetails />} />
        <Route path="stats" element={<PlayerStats />} />
      </Route>
    </Routes>
  );
}

export default App;
