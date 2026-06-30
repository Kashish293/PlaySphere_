import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: 'radial-gradient(circle at center, #1e1b4b 0%, #050814 100%)' }}>
      <div className="animate-fade-in">
        <h1 className="logo-holographic" style={{ fontSize: '5rem', margin: '0 0 1rem 0', fontWeight: '800', letterSpacing: '-0.02em' }}>PlaySphere</h1>
        <p style={{ fontSize: '1.5rem', color: 'var(--text-muted)', marginBottom: '3rem', fontWeight: '300' }}>Powering the Future of Cricket Analytics</p>
        <Link to="/login">
          <button className="btn btn-primary" style={{ fontSize: '1.25rem', padding: '1rem 3rem', borderRadius: '9999px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Enter Sphere
          </button>
        </Link>
      </div>
    </div>
  );
}
