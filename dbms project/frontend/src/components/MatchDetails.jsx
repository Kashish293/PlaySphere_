import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

export default function MatchDetails() {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [formData, setFormData] = useState({ team1_score: 0, team2_score: 0, status: '', match_date: '' });

  const fetchMatch = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/matches/${id}`);
      setMatch(res.data);
      setFormData({
        team1_score: res.data.team1_score,
        team2_score: res.data.team2_score,
        status: res.data.status,
        match_date: res.data.match_date.slice(0, 16)
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMatch();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/matches/${id}`, formData);
      fetchMatch();
    } catch (err) {
      console.error(err);
    }
  };

  if (!match) return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Loading Match...</div>;

  return (
    <div className="animate-fade-in">
      <Link to="/dashboard/matches" style={{ display: 'inline-block', marginBottom: '2rem', color: 'var(--text-muted)', textDecoration: 'none' }}>&larr; Back to Matches</Link>
      
      <div className="grid-layout">
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <span className={match.status === 'Completed' ? 'badge badge-green' : 'badge badge-red'} style={{ border: 'none' }}>{match.status}</span>
            <span style={{ color: 'var(--text-muted)' }}>{new Date(match.match_date).toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-around', marginBottom: '2rem' }}>
            <div style={{ textAlign: 'center' }}>
              <img src={`https://ui-avatars.com/api/?name=${match.team1}&background=random&color=fff&rounded=true`} style={{ width: '28px', height: '28px', opacity: 0.7, border: match.winner_id === match.team1_id ? '2px solid #22c55e' : 'none' }} />
              <h3 style={{ marginTop: '0.5rem', color: match.winner_id === match.team1_id ? '#22c55e' : '#fff' }}>{match.team1}</h3>
            </div>

            <div style={{ textAlign: 'center' }}>
              <h1 style={{ fontSize: '28px', margin: 0, fontWeight: '900', background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {match.team1_score} - {match.team2_score}
              </h1>
              <span style={{ color: 'var(--text-muted)', fontWeight: 'bold', letterSpacing: '2px', fontSize: '0.8rem' }}>RUNS</span>
            </div>

            <div style={{ textAlign: 'center' }}>
              <img src={`https://ui-avatars.com/api/?name=${match.team2}&background=random&color=fff&rounded=true`} style={{ width: '28px', height: '28px', opacity: 0.7, border: match.winner_id === match.team2_id ? '2px solid #22c55e' : 'none' }} />
              <h3 style={{ marginTop: '0.5rem', color: match.winner_id === match.team2_id ? '#22c55e' : '#fff' }}>{match.team2}</h3>
            </div>
          </div>
          
          <p style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)' }}>📍 <strong>Venue:</strong> {match.venue_name}</p>

          {match.status === 'Completed' && (
            <div style={{ width: '100%', marginTop: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '0.5rem', border: '1px solid rgba(34, 197, 94, 0.3)', textAlign: 'center' }}>
              <h3 style={{ margin: 0, color: '#22c55e' }}>
                🏆 WINNER: {match.winner_id === match.team1_id ? match.team1 : match.winner_id === match.team2_id ? match.team2 : 'DRAW'}
              </h3>
            </div>
          )}
        </div>

        <div className="glass-card">
          <h3 className="text-gradient" style={{ margin: '0 0 1.5rem 0' }}>Update Match Data</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#06b6d4' }}>{match.team1} Runs</label>
                <input type="number" value={formData.team1_score} onChange={e => setFormData({...formData, team1_score: e.target.value})} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#8b5cf6' }}>{match.team2} Runs</label>
                <input type="number" value={formData.team2_score} onChange={e => setFormData({...formData, team2_score: e.target.value})} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Status</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                <option value="Scheduled">Scheduled</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Date & Time</label>
              <input type="datetime-local" value={formData.match_date} onChange={e => setFormData({...formData, match_date: e.target.value})} />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Save Match Updates</button>
          </form>
        </div>
      </div>
    </div>
  );
}
