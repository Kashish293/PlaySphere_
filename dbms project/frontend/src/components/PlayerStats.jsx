import { useState, useEffect } from 'react';
import axios from 'axios';

const CircularProgress = ({ value, max, label, color }) => {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const safeValue = Math.min(value, max);
  const strokeDashoffset = circumference - (safeValue / max) * circumference;
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '1rem 0' }}>
      <svg width="90" height="90" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="45" cy="45" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="none" />
        <circle cx="45" cy="45" r={radius} stroke={color} strokeWidth="8" fill="none" 
                strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} 
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1.5s ease-out' }} />
      </svg>
      <div style={{ marginTop: '-60px', marginBottom: '35px', fontSize: '1.25rem', fontWeight: 'bold', color: '#fff' }}>{value}</div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '0.5rem' }}>{label}</div>
    </div>
  );
};

export default function PlayerStats() {
  const [players, setPlayers] = useState([]);
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    axios.get('http://localhost:5000/api/players')
      .then(res => setPlayers(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleSelect = (e) => {
    const pid = e.target.value;
    setSelectedPlayerId(pid);
    if (!pid) {
      setSelectedPlayer(null);
      return;
    }
    const player = players.find(p => p.player_id === parseInt(pid));
    setSelectedPlayer(player);
  };

  const renderRoleStats = () => {
    if (!selectedPlayer) return null;
    const role = selectedPlayer.position || 'Batter';

    if (role === 'Batter') {
      return (
        <div className="grid-layout">
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.runs_scored || 0} max={5000} label="Runs Scored" color="#3b82f6" />
          </div>
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.strike_rate || 0} max={200} label="Strike Rate" color="#ec4899" />
          </div>
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.matches_played || 0} max={100} label="Matches Played" color="#10b981" />
          </div>
        </div>
      );
    }
    
    if (role === 'Bowler') {
      return (
        <div className="grid-layout">
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.wickets_taken || 0} max={200} label="Wickets Taken" color="#ef4444" />
          </div>
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.economy || 0} max={10} label="Economy Rate" color="#f59e0b" />
          </div>
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.matches_played || 0} max={100} label="Matches Played" color="#10b981" />
          </div>
        </div>
      );
    }

    if (role === 'Wicket Keeper') {
      return (
        <div className="grid-layout">
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.stumpings || 0} max={50} label="Stumpings" color="#06b6d4" />
          </div>
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.catches || 0} max={100} label="Catches" color="#10b981" />
          </div>
          <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
            <CircularProgress value={selectedPlayer.matches_played || 0} max={100} label="Matches Played" color="#8b5cf6" />
          </div>
        </div>
      );
    }

    // All Rounder
    return (
      <div className="grid-layout">
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress value={selectedPlayer.runs_scored || 0} max={5000} label="Runs Scored" color="#3b82f6" />
        </div>
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress value={selectedPlayer.wickets_taken || 0} max={200} label="Wickets Taken" color="#ef4444" />
        </div>
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress value={selectedPlayer.matches_played || 0} max={100} label="Matches Played" color="#10b981" />
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in">
      <h2 style={{ marginBottom: '2rem' }}>Player Intelligence Dashboard</h2>
      
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Select Player to Analyze</label>
        <select value={selectedPlayerId} onChange={handleSelect}>
          <option value="">-- Choose a Player --</option>
          {players.map(p => (
            <option key={p.player_id} value={p.player_id}>{p.player_name} ({p.position || 'Batter'})</option>
          ))}
        </select>
      </div>

      {selectedPlayer && (
        <>
          <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <img src={`https://ui-avatars.com/api/?name=${selectedPlayer.player_name}&background=random&color=fff&rounded=true`} style={{ width: '28px', height: '28px', opacity: 0.7 }} />
              <div>
                <h3 className="text-gradient" style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>{selectedPlayer.player_name}</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>Role: {selectedPlayer.position || 'Batter'} | Team: {selectedPlayer.team_name || 'Free Agent'}</p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
               <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff', marginBottom: '0.5rem' }}>{selectedPlayer.matches_played} Matches</div>
               <span className={selectedPlayer.is_injured ? 'badge badge-red' : 'badge badge-green'} style={{ border: 'none', padding: '0.5rem 1rem', fontSize: '1rem' }}>
                 {selectedPlayer.is_injured ? 'Currently Injured' : 'Fit'}
               </span>
            </div>
          </div>
          
          {renderRoleStats()}
        </>
      )}
    </div>
  );
}
