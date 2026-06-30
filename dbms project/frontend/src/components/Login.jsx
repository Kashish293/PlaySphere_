import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(circle at bottom, #1e1b4b 0%, #050814 100%)' }}>
      <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '400px', borderTop: '2px solid rgba(139, 92, 246, 0.5)' }}>
        <h2 className="logo-holographic" style={{ textAlign: 'center', marginBottom: '2rem', display: 'block' }}>PlaySphere</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input type="text" placeholder="Full Name" required onChange={e => setFormData({...formData, name: e.target.value})} />
          <input type="tel" placeholder="Phone Number" required onChange={e => setFormData({...formData, phone: e.target.value})} />
          <input type="email" placeholder="Email Address" required onChange={e => setFormData({...formData, email: e.target.value})} />
          <input type="password" placeholder="Password" required onChange={e => setFormData({...formData, password: e.target.value})} />
          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', padding: '1rem' }}>Access Dashboard</button>
        </form>
      </div>
    </div>
  );
}
