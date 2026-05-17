import React, { useState, useEffect } from 'react';
import { getGoals, getAnalyticsOverview, approveGoal, rejectGoal } from '../api';
import { CheckCircle, XCircle, Users, Target, Activity } from 'lucide-react';

const ManagerDashboard = () => {
  const [goals, setGoals] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [goalsData, analyticsData] = await Promise.all([getGoals(), getAnalyticsOverview()]);
      setGoals(goalsData);
      setAnalytics(analyticsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      if (action === 'approve') await approveGoal(id);
      if (action === 'reject') await rejectGoal(id);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  const pendingGoals = goals.filter(g => g.approvalStatus === 'submitted');
  const otherGoals = goals.filter(g => g.approvalStatus !== 'submitted');

  return (
    <div className="container" style={{ padding: 0 }}>
      <div className="mb-8">
        <h2>Team Overview</h2>
        <p className="form-label">Track analytics and manage pending approvals.</p>
      </div>

      {/* Analytics Widgets */}
      {analytics && (
        <div className="grid grid-cols-3 gap-6 mb-10">
          <div className="glass-card flex items-center gap-4">
            <div style={{ background: 'rgba(139, 92, 246, 0.2)', padding: '1rem', borderRadius: '50%' }}>
              <Target size={24} color="var(--primary)" />
            </div>
            <div>
              <p className="form-label" style={{ marginBottom: 0 }}>Total Goals</p>
              <h2 style={{ fontSize: '2rem', marginBottom: 0 }}>{analytics.totalGoals}</h2>
            </div>
          </div>
          <div className="glass-card flex items-center gap-4">
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '1rem', borderRadius: '50%' }}>
              <CheckCircle size={24} color="var(--success)" />
            </div>
            <div>
              <p className="form-label" style={{ marginBottom: 0 }}>Approved</p>
              <h2 style={{ fontSize: '2rem', marginBottom: 0 }}>{analytics.approvedGoals}</h2>
            </div>
          </div>
          <div className="glass-card flex items-center gap-4">
            <div style={{ background: 'rgba(6, 182, 212, 0.2)', padding: '1rem', borderRadius: '50%' }}>
              <Activity size={24} color="var(--accent)" />
            </div>
            <div>
              <p className="form-label" style={{ marginBottom: 0 }}>Avg Progress</p>
              <h2 style={{ fontSize: '2rem', marginBottom: 0 }}>{analytics.averageProgress}%</h2>
            </div>
          </div>
        </div>
      )}

      {/* Pending Approvals */}
      <h3 className="mb-4">Pending Approvals ({pendingGoals.length})</h3>
      <div className="flex-col gap-4 mb-10">
        {pendingGoals.map(goal => (
          <div key={goal._id} className="glass-card flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <p className="form-label mb-1" style={{ fontSize: '0.75rem' }}>Employee</p>
                <div className="flex items-center gap-2"><Users size={16} color="var(--text-muted)"/> <strong>{goal.employeeId.name}</strong></div>
              </div>
              <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.1)' }}></div>
              <div>
                <h4 style={{ marginBottom: '0.25rem' }}>{goal.title}</h4>
                <p className="form-label" style={{ marginBottom: 0 }}>{goal.thrustArea} • Target: {goal.targetValue} • Weight: {goal.weightage}%</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleAction(goal._id, 'approve')} className="btn btn-success"><CheckCircle size={18}/> Approve</button>
              <button onClick={() => handleAction(goal._id, 'reject')} className="btn btn-danger"><XCircle size={18}/> Reject</button>
            </div>
          </div>
        ))}
        {pendingGoals.length === 0 && <p className="form-label">No pending approvals.</p>}
      </div>

      {/* Team Goals Directory */}
      <h3 className="mb-4">Team Goals Directory</h3>
      <div className="grid grid-cols-2 gap-6">
        {otherGoals.map(goal => (
          <div key={goal._id} className="glass-card flex-col">
            <div className="flex justify-between items-center mb-2">
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{goal.employeeId.name}</span>
              <span className={`badge badge-${goal.approvalStatus}`}>{goal.approvalStatus}</span>
            </div>
            <h4 className="mb-1">{goal.title}</h4>
            <div className="flex justify-between items-end mt-4">
               <div>
                  <span className="form-label" style={{ fontSize: '0.75rem' }}>Status</span>
                  <p style={{ fontSize: '0.9rem' }}>{goal.status.replace('_', ' ')}</p>
               </div>
               <div>
                 <span className="form-label" style={{ fontSize: '0.75rem' }}>Progress</span>
                 <p style={{ fontSize: '0.9rem', textAlign: 'right' }}>{goal.achievedValue} / {goal.targetValue}</p>
               </div>
            </div>
          </div>
        ))}
        {otherGoals.length === 0 && <p className="form-label">No active goals found.</p>}
      </div>
    </div>
  );
};

export default ManagerDashboard;
