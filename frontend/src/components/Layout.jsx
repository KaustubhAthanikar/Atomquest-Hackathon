import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Users, UserCircle } from 'lucide-react';
import { Outlet, useNavigate, Link } from 'react-router-dom';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex" style={{ minHeight: '100vh' }}>
      <aside className="glass-panel flex-col justify-between" style={{ width: '250px', padding: '1.5rem', borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none' }}>
        <div>
          <h2 className="mb-4" style={{ color: 'var(--primary)', letterSpacing: '2px', fontSize: '1.5rem' }}>AtomQuest</h2>
          <nav className="flex-col gap-2 mt-4">
            {user?.role === 'employee' && (
              <Link to="/dashboard" className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none', background: 'transparent' }}>
                <LayoutDashboard size={18} /> My Dashboard
              </Link>
            )}
            {(user?.role === 'manager' || user?.role === 'admin') && (
              <Link to="/team" className="btn btn-secondary" style={{ justifyContent: 'flex-start', border: 'none', background: 'transparent' }}>
                <Users size={18} /> Team Overview
              </Link>
            )}
          </nav>
        </div>
        
        <div className="flex-col gap-4">
          <div className="glass-card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <UserCircle size={32} color="var(--primary)" />
            <div>
              <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-danger" style={{ width: '100%' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-col" style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
