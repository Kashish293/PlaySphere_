import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({ team1_id: '', team2_id: '', venue_name: 'New Delhi Cricket Stadium', match_date: '' });

  const fetchMatches = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/matches');
      setMatches(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTeams = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/teams');
      setTeams(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMatches();
    fetchTeams();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (formData.team1_id === formData.team2_id) {
      alert("Teams must be different");
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/matches', formData);
      setShowAddModal(false);
      fetchMatches();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0 }} className="text-gradient">Matches</h2>
        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">+ Create Match</button>
      </div>

      <div className="grid-layout">
        {matches.map(match => (
          <Link to={`/dashboard/matches/${match.match_id}`} key={match.match_id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span className={match.status === 'Completed' ? 'badge badge-green' : 'badge badge-red'} style={{ fontSize: '0.75rem', border: 'none' }}>{match.status}</span>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(match.match_date).toLocaleString()}</p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'center' }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={`https://ui-avatars.com/api/?name=${match.team1}&background=random&color=fff&rounded=true`} style={{ width: '28px', height: '28px', opacity: 0.7, border: match.winner_id === match.team1_id ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)' }} />
                  <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: match.winner_id === match.team1_id ? '#10b981' : '#fff' }}>{match.team1}</span>
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '2rem', fontWeight: '900', background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {match.team1_score} - {match.team2_score}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>RUNS</div>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <img src={`https://ui-avatars.com/api/?name=${match.team2}&background=random&color=fff&rounded=true`} style={{ width: '28px', height: '28px', opacity: 0.7, border: match.winner_id === match.team2_id ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)' }} />
                  <span style={{ fontWeight: 'bold', fontSize: '1.1rem', color: match.winner_id === match.team2_id ? '#10b981' : '#fff' }}>{match.team2}</span>
                </div>
              </div>

              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                📍 {match.venue_name || 'TBA'}
              </div>

            </div>
          </Link>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 className="text-gradient">Create Match</h3>
            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <select required value={formData.team1_id} onChange={e => setFormData({...formData, team1_id: e.target.value})} style={{ flex: 1 }}>
                  <option value="">Select Team 1</option>
                  {teams.map(t => <option key={t.team_id} value={t.team_id}>{t.team_name}</option>)}
                </select>
                
                <select required value={formData.team2_id} onChange={e => setFormData({...formData, team2_id: e.target.value})} style={{ flex: 1 }}>
                  <option value="">Select Team 2</option>
                  {teams.map(t => <option key={t.team_id} value={t.team_id}>{t.team_name}</option>)}
                </select>
              </div>

              <select required value={formData.venue_name} onChange={e => setFormData({...formData, venue_name: e.target.value})}>
                <option value="New Delhi Cricket Stadium">New Delhi Cricket Stadium</option>
                <option value="Mumbai Cricket Stadium">Mumbai Cricket Stadium</option>
                <option value="Dharamshala Cricket Stadium">Dharamshala Cricket Stadium</option>
                <option value="Chennai Cricket Stadium">Chennai Cricket Stadium</option>
              </select>

              <input type="datetime-local" required value={formData.match_date} onChange={e => setFormData({...formData, match_date: e.target.value})} />

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Schedule Match</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
