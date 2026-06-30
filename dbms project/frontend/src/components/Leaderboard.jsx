import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState({ batters: [], bowlers: [] });

  useEffect(() => {
    axios.get('http://localhost:5000/api/leaderboard')
      .then(res => setLeaderboard(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="animate-fade-in">
      <h2 className="text-gradient" style={{ marginBottom: '2rem', fontSize: '2.5rem' }}>Global Rankings</h2>
      
      <div className="grid-layout">
        {/* Batters */}
        <div className="glass-card">
          <h3 style={{ color: '#06b6d4', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🏏 Top Batters</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {leaderboard.batters.map((player, index) => (
              <div key={player.player_id} style={{ display: 'flex', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min((player.score / 5000) * 100, 100)}%`, background: 'linear-gradient(90deg, rgba(6, 182, 212, 0.2), rgba(139, 92, 246, 0.3))', zIndex: 0 }}></div>
                <div style={{ zIndex: 1, fontWeight: 'bold', width: '30px', color: index < 3 ? '#ec4899' : 'var(--text-muted)' }}>#{index + 1}</div>
                <div style={{ zIndex: 1, flex: 1, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img src={`https://ui-avatars.com/api/?name=${player.player_name}&background=random&color=fff&rounded=true`} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#fff' }}>{player.player_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{player.team_name || 'Free Agent'}</div>
                  </div>
                </div>
                <div style={{ zIndex: 1, fontWeight: 'bold', color: '#06b6d4', fontSize: '1.2rem' }}>{player.score}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bowlers */}
        <div className="glass-card">
          <h3 style={{ color: '#ec4899', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🎯 Top Bowlers</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {leaderboard.bowlers.map((player, index) => (
              <div key={player.player_id} style={{ display: 'flex', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min((player.score / 200) * 100, 100)}%`, background: 'linear-gradient(90deg, rgba(236, 72, 153, 0.2), rgba(139, 92, 246, 0.3))', zIndex: 0 }}></div>
                <div style={{ zIndex: 1, fontWeight: 'bold', width: '30px', color: index < 3 ? '#06b6d4' : 'var(--text-muted)' }}>#{index + 1}</div>
                <div style={{ zIndex: 1, flex: 1, display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <img src={`https://ui-avatars.com/api/?name=${player.player_name}&background=random&color=fff&rounded=true`} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#fff' }}>{player.player_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{player.team_name || 'Free Agent'}</div>
                  </div>
                </div>
                <div style={{ zIndex: 1, fontWeight: 'bold', color: '#ec4899', fontSize: '1.2rem' }}>{player.score}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
