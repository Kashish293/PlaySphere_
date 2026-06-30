import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', coach_id: '', player_ids: [] });
  const [players, setPlayers] = useState([]);
  const [coaches, setCoaches] = useState([]); 
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const fetchTeams = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/teams');
      setTeams(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPlayers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/players');
      setPlayers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchPlayers();
    setCoaches([{ id: 3, name: 'Coach One' }, { id: 4, name: 'Coach Two' }]);
  }, []);

  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this team?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/teams/${id}`);
      fetchTeams();
      showToast('Team deleted successfully');
    } catch (err) {
      console.error(err);
      setError('Failed to delete team');
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    console.log("Submitting team payload:", formData);
    try {
      // Create team
      const res = await axios.post('http://localhost:5000/api/teams', formData);
      console.log("Team created response:", res.data);
      
      // Update players to belong to this team
      if (formData.player_ids.length > 0) {
        for (let pid of formData.player_ids) {
          await axios.put(`http://localhost:5000/api/players/${pid}`, { team_id: res.data.team_id });
        }
      }

      setShowAddModal(false);
      setFormData({ name: '', coach_id: '', player_ids: [] });
      fetchTeams();
      fetchPlayers();
      showToast('Team created successfully!');
    } catch (err) {
      console.error("Team creation error:", err);
      setError(err.response?.data?.error || 'Failed to create team');
    }
  };

  const handlePlayerSelect = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) selected.push(options[i].value);
    }
    setFormData({ ...formData, player_ids: selected });
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <div className="animate-fade-in">
      {toast && <div className="toast">{toast}</div>}
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0 }} className="text-gradient">Team Management</h2>
        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">+ Add Team</button>
      </div>

      <div className="grid-layout">
        {teams.map(team => (
          <Link to={`/dashboard/teams/${team.team_id}`} key={team.team_id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <img src={team.logo_url || `https://ui-avatars.com/api/?name=${team.team_name}&background=random&color=fff`} 
                   alt={team.team_name} 
                   style={{ width: '28px', height: '28px', borderRadius: '50%', marginBottom: '1rem', border: '1px solid rgba(6, 182, 212, 0.5)', opacity: 0.7 }} />
              <h3 className="text-gradient" style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem' }}>{team.team_name}</h3>
              <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-muted)' }}>Coach: <span style={{ color: '#fff' }}>{team.coach_name || 'No Coach'}</span></p>
              <div style={{ margin: '1rem 0', padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem' }}>
                <strong style={{ color: '#06b6d4' }}>Total Points: {team.points}</strong>
              </div>
              <button 
                onClick={(e) => handleDelete(e, team.team_id)} 
                className="btn btn-danger" 
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', width: '100%', marginTop: 'auto' }}
              >
                Delete Team
              </button>
            </div>
          </Link>
        ))}
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <h3 className="text-gradient" style={{ marginTop: 0 }}>Add New Team</h3>
            {error && <div style={{ color: '#ef4444', marginBottom: '1rem', padding: '0.5rem', background: 'rgba(239,68,68,0.1)', borderRadius: '0.5rem' }}>{error}</div>}
            
            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <input type="text" placeholder="Team Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <select value={formData.coach_id} onChange={e => setFormData({...formData, coach_id: e.target.value})}>
                <option value="">Select Coach (Optional)</option>
                {coaches.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Assign Players</label>
                <div style={{ maxHeight: '150px', overflowY: 'auto', background: 'rgba(15, 23, 42, 0.6)', padding: '0.5rem', borderRadius: '0.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                  {players.map(p => (
                    <label key={p.player_id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <input 
                        type="checkbox" 
                        style={{ width: 'auto' }}
                        checked={formData.player_ids.includes(p.player_id)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          if (checked) {
                            setFormData({ ...formData, player_ids: [...formData.player_ids, p.player_id] });
                          } else {
                            setFormData({ ...formData, player_ids: formData.player_ids.filter(id => id !== p.player_id) });
                          }
                        }}
                      />
                      <span style={{ color: p.team_id ? 'var(--text-muted)' : '#fff' }}>
                        {p.player_name} ({p.position}) {p.team_name ? ` - Currently in ${p.team_name}` : ''}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Team</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
