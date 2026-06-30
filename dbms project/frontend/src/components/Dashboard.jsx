import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Dashboard() {
  const [topPlayers, setTopPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/analytics/top-players');
        setTopPlayers(res.data);
      } catch (err) {
        console.error("Error fetching top players:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h2>Analytics Dashboard</h2>
      <div className="card" style={{ marginTop: '20px' }}>
        <h3>Top Players</h3>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <th>Name</th>
              <th>Team</th>
              <th>Points</th>
              <th>Assists</th>
            </tr>
          </thead>
          <tbody>
            {topPlayers.map(p => (
              <tr key={p.player_id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '8px 0' }}>{p.player_name}</td>
                <td>{p.team_name || 'N/A'}</td>
                <td>{p.total_points}</td>
                <td>{p.total_assists}</td>
              </tr>
            ))}
            {topPlayers.length === 0 && (
              <tr><td colSpan="4">No data available (Database might be empty or connection failed)</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
