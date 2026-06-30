import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

export default function TeamDetails() {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState('');
  const [error, setError] = useState(null);

  const fetchTeam = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/teams/${id}`);
      setTeam(res.data);
      setSelectedCoach(res.data.coach_id || '');
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [id]);

  const handleUpdateCoach = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await axios.put(`http://localhost:5000/api/teams/${id}/coach`, { coach_id: selectedCoach });
      fetchTeam();
      alert("Coach updated successfully");
    } catch (err) {
      setError("Failed to update coach. (Ensure Coach ID is valid in Coaches table)");
    }
  };

  if (!team) return <div className="animate-fade-in"><p>Loading team details...</p></div>;

  return (
    <div className="animate-fade-in">
      <Link to="/dashboard/teams" style={{ display: 'inline-block', marginBottom: '2rem', color: 'var(--text-muted)', textDecoration: 'none' }}>&larr; Back to Teams</Link>
      
      <div className="glass-card" style={{ marginBottom: '2rem' }}>
        <h2 className="text-gradient" style={{ margin: '0 0 1rem 0' }}>{team.team_name}</h2>
        <p style={{ margin: '0 0 0.5rem 0' }}><strong>Sport:</strong> Cricket</p>
        <p style={{ margin: '0 0 0.5rem 0' }}><strong>Total Points:</strong> {team.points}</p>
        <p style={{ margin: 0 }}><strong>Current Coach:</strong> {team.coach_name || 'No Coach Assigned'}</p>
      </div>

      <div className="grid-layout">
        <div className="glass-card">
          <h3 style={{ margin: '0 0 1rem 0' }}>Update Coach</h3>
          {error && <p style={{ color: '#ef4444' }}>{error}</p>}
          <form onSubmit={handleUpdateCoach} style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
            <select value={selectedCoach} onChange={(e) => setSelectedCoach(e.target.value)}>
              <option value="">Select a coach ID (Raw ID for demo)</option>
              <option value="1">Coach One (ID: 1)</option>
              <option value="2">Coach Two (ID: 2)</option>
            </select>
            <button type="submit" className="btn btn-primary">Update Coach</button>
          </form>
        </div>

        <div className="glass-card">
          <h3 style={{ margin: '0 0 1rem 0' }}>Players in Team</h3>
          {team.players && team.players.length > 0 ? (
            <ul style={{ paddingLeft: '1.5rem', margin: 0, color: 'var(--text-muted)' }}>
              {team.players.map(p => (
                <li key={p.player_id} style={{ marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-main)' }}>{p.player_name}</span> - {p.position || 'No Role'}
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No players in this team.</p>
          )}
        </div>
      </div>
    </div>
  );
}
