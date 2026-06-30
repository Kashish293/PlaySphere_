import { Outlet, Link, useLocation } from 'react-router-dom';

export default function MainLayout() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2 className="logo-holographic" style={{ padding: '0 1.5rem', margin: 0, fontSize: '1.8rem' }}>PlaySphere</h2>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>📖 History of Cricket</Link>
          <Link to="/dashboard/leaderboard" className={`nav-link ${isActive('/dashboard/leaderboard')}`}>🏆 Rankings</Link>
          <Link to="/dashboard/players" className={`nav-link ${isActive('/dashboard/players')}`}>🏏 Players</Link>
          <Link to="/dashboard/teams" className={`nav-link ${isActive('/dashboard/teams')}`}>🛡️ Team Management</Link>
          <Link to="/dashboard/matches" className={`nav-link ${isActive('/dashboard/matches')}`}>🏟️ Matches</Link>
          <Link to="/dashboard/stats" className={`nav-link ${isActive('/dashboard/stats')}`}>📊 Player Stats</Link>
        </nav>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
