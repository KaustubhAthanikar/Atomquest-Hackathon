import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { login } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { KeyRound, Mail } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { loginAuth } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const data = await login({ email, password });
      loginAuth(data, data.token);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center" style={{ minHeight: '100vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem' }}>
        <div className="text-center mb-6">
          <h1 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>AtomQuest</h1>
          <p className="form-label">Sign in to manage your performance goals</p>
        </div>

        {error && <div className="glass-card mb-4" style={{ color: 'var(--danger)', borderColor: 'var(--danger)', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" style={{ width: '100%', paddingLeft: '2.75rem' }} placeholder="you@company.com" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <KeyRound size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="form-input" style={{ width: '100%', paddingLeft: '2.75rem' }} placeholder="••••••••" />
            </div>
          </div>

          <button type="submit" className="btn btn-primary mt-4" style={{ width: '100%' }}>Sign In</button>
        </form>

        <p className="text-center mt-6 form-label">
          Don't have an account? <Link to="/register" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
