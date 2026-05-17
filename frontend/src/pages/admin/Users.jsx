import React, { useEffect, useState } from 'react';
import { getUsers, getManagers, assignManager, deactivateUser } from '../../services/adminService';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { UserX, Link2, ChevronDown, ChevronRight, Users as UsersIcon } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);
  const [selectedManager, setSelectedManager] = useState('');
  const [expandedManager, setExpandedManager] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'hierarchy'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersData, managersData] = await Promise.all([getUsers(), getManagers()]);
      setUsers(usersData);
      setManagers(managersData);
      setLoading(false);
    } catch (err) { setLoading(false); }
  };

  const handleDeactivate = async (id) => {
    if (confirm('Deactivate this user?')) {
      try {
        await deactivateUser(id);
        fetchData();
      } catch (err) { alert(err.message); }
    }
  };

  const handleAssignManager = async (employeeId) => {
    if (!selectedManager) return;
    try {
      await assignManager(employeeId, selectedManager);
      setAssigningId(null);
      setSelectedManager('');
      fetchData();
    } catch (err) { alert(err.response?.data?.message || err.message); }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-muted-foreground">Loading users...</div>;

  const employees = users.filter(u => u.role === 'employee');
  const managerUsers = users.filter(u => u.role === 'manager');
  const adminUsers = users.filter(u => u.role === 'admin');

  // Build hierarchy: manager -> employees
  const hierarchy = managerUsers.map(mgr => ({
    ...mgr,
    teamMembers: employees.filter(emp => emp.managerId?._id === mgr._id)
  }));
  const unassigned = employees.filter(emp => !emp.managerId);

  const inputClass = "flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
        <div className="flex items-center gap-2">
          <Button 
            variant={viewMode === 'table' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setViewMode('table')}
          >
            Table View
          </Button>
          <Button 
            variant={viewMode === 'hierarchy' ? 'default' : 'outline'} 
            size="sm" 
            onClick={() => setViewMode('hierarchy')}
          >
            <UsersIcon className="w-4 h-4 mr-2" /> Hierarchy View
          </Button>
        </div>
      </div>

      {viewMode === 'table' ? (
        /* ========== TABLE VIEW ========== */
        <Card>
          <CardContent className="p-0">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground border-b">
                <tr>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Role</th>
                  <th className="px-6 py-3 font-medium">Department</th>
                  <th className="px-6 py-3 font-medium">Manager</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-3 font-medium">
                      {user.name}
                      <span className="block text-xs text-muted-foreground font-normal">{user.email}</span>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'manager' ? 'warning' : 'outline'} className="capitalize">
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-3">{user.department || '-'}</td>
                    <td className="px-6 py-3">
                      {user.role === 'employee' ? (
                        assigningId === user._id ? (
                          <div className="flex items-center gap-2">
                            <select 
                              value={selectedManager} 
                              onChange={e => setSelectedManager(e.target.value)} 
                              className={`${inputClass} w-40`}
                            >
                              <option value="">Select Manager</option>
                              {managers.map(m => (
                                <option key={m._id} value={m._id}>{m.name}</option>
                              ))}
                            </select>
                            <Button size="sm" onClick={() => handleAssignManager(user._id)}>Save</Button>
                            <Button size="sm" variant="ghost" onClick={() => { setAssigningId(null); setSelectedManager(''); }}>✕</Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span>{user.managerId?.name || <span className="text-amber-500 text-xs">Unassigned</span>}</span>
                            <Button size="sm" variant="ghost" className="h-6 px-2 text-primary" onClick={() => { setAssigningId(user._id); setSelectedManager(user.managerId?._id || ''); }}>
                              <Link2 className="w-3 h-3" />
                            </Button>
                          </div>
                        )
                      ) : '-'}
                    </td>
                    <td className="px-6 py-3">
                      {user.isActive !== false ? <Badge variant="success">Active</Badge> : <Badge variant="destructive">Inactive</Badge>}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDeactivate(user._id)}>
                        <UserX className="w-4 h-4 mr-1"/> Deactivate
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        /* ========== HIERARCHY VIEW ========== */
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Organizational hierarchy showing managers and their assigned employees.</p>

          {/* Admin Users */}
          {adminUsers.length > 0 && (
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Badge variant="destructive">Admin</Badge> Administrators
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-3">
                  {adminUsers.map(a => (
                    <div key={a._id} className="flex items-center gap-2 bg-muted px-3 py-2 rounded-md">
                      <div className="h-8 w-8 rounded-full bg-destructive/20 flex items-center justify-center text-destructive text-xs font-bold">{a.name.charAt(0)}</div>
                      <div>
                        <p className="text-sm font-medium">{a.name}</p>
                        <p className="text-xs text-muted-foreground">{a.department || 'N/A'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Manager -> Employee Tree */}
          {hierarchy.map(mgr => (
            <Card key={mgr._id} className="overflow-hidden">
              <div 
                className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setExpandedManager(expandedManager === mgr._id ? null : mgr._id)}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600 font-bold">{mgr.name.charAt(0)}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{mgr.name}</p>
                      <Badge variant="warning">Manager</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{mgr.email} • {mgr.department || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">{mgr.teamMembers.length} employee{mgr.teamMembers.length !== 1 ? 's' : ''}</span>
                  {expandedManager === mgr._id ? <ChevronDown className="w-5 h-5 text-muted-foreground" /> : <ChevronRight className="w-5 h-5 text-muted-foreground" />}
                </div>
              </div>
              {expandedManager === mgr._id && (
                <div className="border-t bg-muted/20 px-6 py-4">
                  {mgr.teamMembers.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">No employees assigned to this manager.</p>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                      {mgr.teamMembers.map(emp => (
                        <div key={emp._id} className="flex items-center gap-3 bg-card border rounded-md p-3">
                          <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">{emp.name.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-medium">{emp.name}</p>
                            <p className="text-xs text-muted-foreground">{emp.designation || emp.department || 'N/A'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}

          {/* Unassigned Employees */}
          {unassigned.length > 0 && (
            <Card className="border-amber-500/50">
              <CardHeader className="py-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Badge variant="warning">⚠</Badge> Unassigned Employees
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {unassigned.map(emp => (
                    <div key={emp._id} className="flex items-center justify-between bg-muted/50 border rounded-md p-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-xs font-bold">{emp.name.charAt(0)}</div>
                        <div>
                          <p className="text-sm font-medium">{emp.name}</p>
                          <p className="text-xs text-muted-foreground">{emp.department || 'N/A'}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setViewMode('table'); setAssigningId(emp._id); }}>
                        <Link2 className="w-3 h-3 mr-1" /> Assign
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}