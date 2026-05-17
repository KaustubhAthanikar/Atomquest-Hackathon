import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { LogOut, LayoutDashboard, Target, Activity, CheckCircle, Users, FileText, UsersRound } from 'lucide-react';
import { Button } from '../components/ui/button';

const CommonLayout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const employeeLinks = [
    { label: 'Dashboard', path: '/employee/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Goals', path: '/employee/goals', icon: <Target size={20} /> },
    { label: 'Check-ins', path: '/employee/checkins', icon: <Activity size={20} /> },
  ];

  const managerLinks = [
    { label: 'Dashboard', path: '/manager/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Approvals', path: '/manager/approvals', icon: <CheckCircle size={20} /> },
    { label: 'Team Goals', path: '/manager/team-goals', icon: <Target size={20} /> },
    { label: 'My Team', path: '/manager/my-team', icon: <UsersRound size={20} /> },
  ];

  const adminLinks = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
    { label: 'Users & Hierarchy', path: '/admin/users', icon: <Users size={20} /> },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: <FileText size={20} /> },
  ];

  let navLinks = [];
  if (user?.role === 'employee') navLinks = employeeLinks;
  if (user?.role === 'manager') navLinks = managerLinks;
  if (user?.role === 'admin') navLinks = adminLinks;

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-card hidden md:flex flex-col justify-between">
        <div>
          <div className="h-16 flex items-center px-6 border-b">
            <h1 className="text-xl font-bold text-primary tracking-wider">AtomQuest</h1>
          </div>
          <nav className="p-4 space-y-2">
            {navLinks.map((link) => {
              const isActive = location.pathname.startsWith(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                    isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`}
                >
                  {link.icon}
                  <span className="font-medium">{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className="p-4 border-t">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="h-16 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-10">
          <h2 className="text-lg font-semibold capitalize">
            {location.pathname.split('/').pop().replace('-', ' ')}
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Welcome back!</span>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-y-auto bg-muted/20">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CommonLayout;
