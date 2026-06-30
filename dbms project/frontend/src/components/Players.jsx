import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '', email: '', team_id: '', position: 'Batter',
    is_injured: false, recovery_time: '',
    runs_scored: 0, wickets_taken: 0, stumpings: 0,
    matches_played: 0, strike_rate: 0, economy: 0, catches: 0
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);

  const fetchPlayers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/players');
      setPlayers(res.data);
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
    fetchPlayers();
    fetchTeams();
  }, []);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const openModal = (player = null) => {
    setError(null);
    if (player) {
      setEditingId(player.player_id);
      setFormData({
        name: player.player_name,
        email: player.email,
        team_id: player.team_id || '',
        position: player.position || 'Batter',
        is_injured: player.is_injured || false,
        recovery_time: player.recovery_time || '',
        runs_scored: player.runs_scored || 0,
        wickets_taken: player.wickets_taken || 0,
        stumpings: player.stumpings || 0,
        matches_played: player.matches_played || 0,
        strike_rate: player.strike_rate || 0,
        economy: player.economy || 0,
        catches: player.catches || 0
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '', email: '', team_id: '', position: 'Batter',
        is_injured: false, recovery_time: '',
        runs_scored: 0, wickets_taken: 0, stumpings: 0,
        matches_played: 0, strike_rate: 0, economy: 0, catches: 0
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = {
        ...formData,
        team_id: formData.team_id || null,

        runs_scored: Number(formData.runs_scored) || 0,
        wickets_taken: Number(formData.wickets_taken) || 0,
        stumpings: Number(formData.stumpings) || 0,
        matches_played: Number(formData.matches_played) || 0,
        catches: Number(formData.catches) || 0,

        strike_rate: Number(formData.strike_rate) || 0,
        economy: Number(formData.economy) || 0
      };

      if (editingId) {
        await axios.put(`http://localhost:5000/api/players/${editingId}`, payload);
      } else {
        await axios.post('http://localhost:5000/api/players', payload);
      }

      closeModal();
      fetchPlayers();

    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };


  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this player?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/players/${id}`);
      fetchPlayers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0 }} className="text-gradient">Player Roster</h2>
        <button onClick={() => openModal()} className="btn btn-primary">+ Add Player</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {players.map(p => {
          let progress = 0;
          let progressColor = 'rgba(6, 182, 212, 0.2)';
          if (p.position === 'Batter' || p.position === 'Wicket Keeper') {
            progress = Math.min((p.runs_scored / 5000) * 100, 100);
            progressColor = 'linear-gradient(90deg, rgba(6, 182, 212, 0.2), rgba(139, 92, 246, 0.3))';
          } else {
            progress = Math.min((p.wickets_taken / 200) * 100, 100);
            progressColor = 'linear-gradient(90deg, rgba(236, 72, 153, 0.2), rgba(139, 92, 246, 0.3))';
          }

          return (
            <div key={p.player_id} className="glass-card" style={{ display: 'flex', alignItems: 'center', padding: '1rem', gap: '1.5rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${progress}%`, background: progressColor, zIndex: 0, transition: 'width 1s ease-out' }}></div>

              <div style={{ zIndex: 1, display: 'flex', alignItems: 'center', gap: '1.5rem', width: '100%' }}>
                <img src={`https://ui-avatars.com/api/?name=${p.player_name}&background=random&color=fff&rounded=true`} style={{ width: '28px', height: '28px', borderRadius: '50%', opacity: 0.7 }} />

                <div style={{ flex: '1', minWidth: '200px' }}>
                  <h3 style={{ margin: '0 0 0.2rem 0', color: '#fff', fontSize: '1.2rem' }}>{p.player_name}</h3>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>{p.position} | {p.team_name || 'Free Agent'}</p>
                </div>

                <div style={{ flex: '2', display: 'flex', gap: '2rem', justifyContent: 'center' }}>
                  {(p.position === 'Batter' || p.position === 'All Rounder') && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#06b6d4', fontWeight: 'bold', fontSize: '1.2rem' }}>{p.runs_scored}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Runs</div>
                    </div>
                  )}
                  {(p.position === 'Bowler' || p.position === 'All Rounder') && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#ec4899', fontWeight: 'bold', fontSize: '1.2rem' }}>{p.wickets_taken}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Wickets</div>
                    </div>
                  )}
                  {p.position === 'Wicket Keeper' && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ color: '#8b5cf6', fontWeight: 'bold', fontSize: '1.2rem' }}>{p.stumpings}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stumpings</div>
                    </div>
                  )}
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ color: '#10b981', fontWeight: 'bold', fontSize: '1.2rem' }}>{p.matches_played}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Matches</div>
                  </div>
                </div>

                <div style={{ width: '100px', textAlign: 'center' }}>
                  {p.is_injured ? <span className="badge badge-red">Injured</span> : <span className="badge badge-green">Fit</span>}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => openModal(p)} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Edit</button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in" style={{ maxWidth: '600px' }}>
            <h3 className="text-gradient" style={{ marginTop: 0 }}>{editingId ? 'Edit Player' : 'Add Player'}</h3>
            {error && <div style={{ color: '#ef4444', marginBottom: '1rem', padding: '0.5rem', background: 'rgba(239,68,68,0.1)', borderRadius: '0.5rem' }}>{error}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} required style={{ gridColumn: 'span 2' }} />
              <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required style={{ gridColumn: 'span 2' }} />

              <select name="team_id" value={formData.team_id} onChange={handleChange}>
                <option value="">No Team</option>
                {teams.map(t => <option key={t.team_id} value={t.team_id}>{t.team_name}</option>)}
              </select>

              <select name="position" value={formData.position} onChange={handleChange}>
                <option value="Batter">Batter</option>
                <option value="Bowler">Bowler</option>
                <option value="Wicket Keeper">Wicket Keeper</option>
                <option value="All Rounder">All Rounder</option>
              </select>

              {/* Dynamic Stat Fields based on Role */}
              <div style={{ gridColumn: 'span 2', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                <h4 style={{ margin: '0 0 1rem 0', color: 'var(--text-muted)' }}>Performance Stats</h4>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 30%' }}>
                    <label style={{ fontSize: '0.8rem', color: '#fff' }}>Matches Played</label>
                    <input type="number" name="matches_played" value={formData.matches_played} onChange={handleChange} />
                  </div>

                  {(formData.position === 'Batter' || formData.position === 'All Rounder' || formData.position === 'Wicket Keeper') && (
                    <>
                      <div style={{ flex: '1 1 30%' }}>
                        <label style={{ fontSize: '0.8rem', color: '#06b6d4' }}>Runs Scored</label>
                        <input type="number" name="runs_scored" value={formData.runs_scored} onChange={handleChange} />
                      </div>
                      <div style={{ flex: '1 1 30%' }}>
                        <label style={{ fontSize: '0.8rem', color: '#ec4899' }}>Strike Rate</label>
                        <input type="number" step="0.01" name="strike_rate" value={formData.strike_rate} onChange={handleChange} />
                      </div>
                    </>
                  )}

                  {(formData.position === 'Bowler' || formData.position === 'All Rounder') && (
                    <>
                      <div style={{ flex: '1 1 30%' }}>
                        <label style={{ fontSize: '0.8rem', color: '#ec4899' }}>Wickets Taken</label>
                        <input type="number" name="wickets_taken" value={formData.wickets_taken} onChange={handleChange} />
                      </div>
                      <div style={{ flex: '1 1 30%' }}>
                        <label style={{ fontSize: '0.8rem', color: '#f59e0b' }}>Economy</label>
                        <input type="number" step="0.01" name="economy" value={formData.economy} onChange={handleChange} />
                      </div>
                    </>
                  )}

                  {formData.position === 'Wicket Keeper' && (
                    <>
                      <div style={{ flex: '1 1 30%' }}>
                        <label style={{ fontSize: '0.8rem', color: '#8b5cf6' }}>Stumpings</label>
                        <input type="number" name="stumpings" value={formData.stumpings} onChange={handleChange} />
                      </div>
                      <div style={{ flex: '1 1 30%' }}>
                        <label style={{ fontSize: '0.8rem', color: '#10b981' }}>Catches</label>
                        <input type="number" name="catches" value={formData.catches} onChange={handleChange} />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {editingId && (
                <div style={{ gridColumn: 'span 2', padding: '1rem', background: 'rgba(239,68,68,0.05)', borderRadius: '0.5rem', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: formData.is_injured ? '1rem' : '0' }}>
                    <input type="checkbox" name="is_injured" checked={formData.is_injured} onChange={handleChange} style={{ width: 'auto' }} />
                    Is Player Injured?
                  </label>
                  {formData.is_injured && (
                    <input type="text" name="recovery_time" placeholder="Expected Recovery Time (e.g., 2 weeks)" value={formData.recovery_time} onChange={handleChange} required />
                  )}
                </div>
              )}

              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Player</button>
                <button type="button" onClick={closeModal} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                {editingId && <button type="button" onClick={() => handleDelete(editingId)} className="btn btn-danger" style={{ flex: 1 }}>Delete</button>}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
