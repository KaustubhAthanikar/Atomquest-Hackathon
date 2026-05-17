import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { register } from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { KeyRound, Mail, User, Briefcase, Building } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'employee', department: '', designation: '' });
  const [error, setError] = useState('');
  const { loginAuth } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const data = await register(formData);
      loginAuth(data, data.token);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center" style={{ minHeight: '100vh', padding: '2rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem' }}>
        <div className="text-center mb-6">
          <h1 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>AtomQuest</h1>
          <p className="form-label">Create your account to get started</p>
        </div>

        {error && <div className="glass-card mb-4" style={{ color: 'var(--danger)', borderColor: 'var(--danger)', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)' }}>{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="text" name="name" required value={formData.name} onChange={handleChange} className="form-input" style={{ width: '100%', paddingLeft: '2.75rem' }} placeholder="John Doe" />
            </div>
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="email" name="email" required value={formData.email} onChange={handleChange} className="form-input" style={{ width: '100%', paddingLeft: '2.75rem' }} placeholder="you@company.com" />
            </div>
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <KeyRound size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="password" name="password" required value={formData.password} onChange={handleChange} className="form-input" style={{ width: '100%', paddingLeft: '2.75rem' }} placeholder="••••••••" />
            </div>
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Role</label>
            <select name="role" value={formData.role} onChange={handleChange} className="form-select" style={{ width: '100%' }}>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Department</label>
            <div style={{ position: 'relative' }}>
              <Building size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="text" name="department" value={formData.department} onChange={handleChange} className="form-input" style={{ width: '100%', paddingLeft: '2.75rem' }} placeholder="Engineering" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Designation</label>
            <div style={{ position: 'relative' }}>
              <Briefcase size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input type="text" name="designation" value={formData.designation} onChange={handleChange} className="form-input" style={{ width: '100%', paddingLeft: '2.75rem' }} placeholder="Developer" />
            </div>
          </div>

          <button type="submit" className="btn btn-primary mt-4" style={{ width: '100%', gridColumn: 'span 2' }}>Register Account</button>
        </form>

        <p className="text-center mt-6 form-label">
          Already have an account? <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
