import React, { useEffect } from 'react';
import { useGoalStore } from '../../store/goalStore';
import { useAuthStore } from '../../store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Target, CheckCircle2, Clock, Activity, UserCheck } from 'lucide-react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { goals, fetchGoals, isLoading } = useGoalStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  if (isLoading) return <div>Loading dashboard...</div>;

  const totalGoals = goals.length;
  const approvedGoals = goals.filter(g => g.approvalStatus === 'approved').length;
  const pendingGoals = goals.filter(g => g.approvalStatus === 'submitted').length;
  const draftGoals = goals.filter(g => ['draft', 'rejected'].includes(g.approvalStatus)).length;
  
  const avgProgress = goals.length > 0 
    ? Math.round(goals.reduce((acc, g) => {
        const progress = g.targetValue > 0 ? (g.achievedValue / g.targetValue) * 100 : 0;
        return acc + progress;
      }, 0) / goals.length)
    : 0;

  const pieData = [
    { name: 'Approved', value: approvedGoals, color: '#10b981' },
    { name: 'Pending', value: pendingGoals, color: '#f59e0b' },
    { name: 'Draft', value: draftGoals, color: '#64748b' }
  ].filter(d => d.value > 0);

  const trendData = [
    { name: 'Q1', progress: 20 },
    { name: 'Q2', progress: 45 },
    { name: 'Q3', progress: 68 },
    { name: 'Q4', progress: avgProgress }
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Employee Dashboard</h2>

      {/* My Reporting Manager Card */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="py-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">My Reporting Manager</p>
              {user?.managerId ? (
                <div>
                  <p className="text-lg font-semibold">{user.managerId.name}</p>
                  <p className="text-sm text-muted-foreground">{user.managerId.email} • {user.managerId.department || 'N/A'}</p>
                </div>
              ) : (
                <p className="text-sm text-amber-600 font-medium">No manager assigned yet. Contact admin.</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalGoals}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Goals</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{approvedGoals}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingGoals}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgProgress}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Goal Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">No data available</div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Quarterly Progress Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="progress" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}