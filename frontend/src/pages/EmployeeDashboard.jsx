import React, { useState, useEffect } from 'react';
import { getGoals, createGoal, submitGoals, deleteGoal, addQuarterlyUpdate } from '../api';
import { Plus, Target, CheckCircle, Activity, Trash2, Send } from 'lucide-react';

const EmployeeDashboard = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCheckinModal, setShowCheckinModal] = useState(null); // stores goal id
  const [formData, setFormData] = useState({ title: '', thrustArea: '', uomType: 'numeric', measurementDirection: 'max', targetValue: '', weightage: '' });
  const [checkinData, setCheckinData] = useState({ quarter: 'Q1', actualValue: '', employeeComment: '' });

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const data = await getGoals();
      setGoals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalWeightage = goals.reduce((sum, g) => sum + g.weightage, 0);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createGoal({ ...formData, targetValue: Number(formData.targetValue), weightage: Number(formData.weightage) });
      setShowModal(false);
      setFormData({ title: '', thrustArea: '', uomType: 'numeric', measurementDirection: 'max', targetValue: '', weightage: '' });
      fetchGoals();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this draft goal?')) {
      try {
        await deleteGoal(id);
        fetchGoals();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleSubmitAll = async () => {
    try {
      await submitGoals();
      fetchGoals();
      alert('Goals submitted successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCheckin = async (e) => {
    e.preventDefault();
    try {
      await addQuarterlyUpdate(showCheckinModal, { ...checkinData, actualValue: Number(checkinData.actualValue) });
      setShowCheckinModal(null);
      setCheckinData({ quarter: 'Q1', actualValue: '', employeeComment: '' });
      fetchGoals();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusBadge = (status, approvalStatus) => {
    if (approvalStatus !== 'approved') {
      return <span className={`badge badge-${approvalStatus}`}>{approvalStatus}</span>;
    }
    return <span className={`badge badge-${status.replace('_', '-')}`}>{status.replace('_', ' ')}</span>;
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="container" style={{ padding: 0 }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2>My Performance Goals</h2>
          <p className="form-label">Manage your yearly targets and check-ins</p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span className="form-label" style={{ marginBottom: 0 }}>Total Weightage:</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 600, color: totalWeightage === 100 ? 'var(--success)' : totalWeightage > 100 ? 'var(--danger)' : 'var(--warning)' }}>{totalWeightage}%</span>
          </div>
          {totalWeightage === 100 && goals.some(g => ['draft', 'rejected'].includes(g.approvalStatus)) && (
             <button onClick={handleSubmitAll} className="btn btn-success"><Send size={18}/> Submit for Approval</button>
          )}
          <button onClick={() => setShowModal(true)} className="btn btn-primary" disabled={goals.length >= 8 || totalWeightage >= 100}>
            <Plus size={18} /> New Goal
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {goals.map(goal => (
          <div key={goal._id} className="glass-card flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 style={{ fontSize: '1.25rem' }}>{goal.title}</h3>
                {getStatusBadge(goal.status, goal.approvalStatus)}
              </div>
              <p className="form-label mb-4">{goal.thrustArea}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-4" style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px' }}>
                <div>
                  <span className="form-label" style={{ fontSize: '0.75rem' }}>Target</span>
                  <div className="flex items-center gap-2 mt-1"><Target size={16} color="var(--primary)"/> <span>{goal.targetValue} {goal.uomType === 'percentage' ? '%' : ''}</span></div>
                </div>
                <div>
                  <span className="form-label" style={{ fontSize: '0.75rem' }}>Weightage</span>
                  <div className="flex items-center gap-2 mt-1"><Activity size={16} color="var(--accent)"/> <span>{goal.weightage}%</span></div>
                </div>
              </div>

              {goal.approvalStatus === 'approved' && (
                <div className="mb-4">
                  <div className="flex justify-between mb-1 form-label" style={{ fontSize: '0.75rem' }}>
                    <span>Progress</span>
                    <span>{goal.achievedValue} / {goal.targetValue}</span>
                  </div>
                  <div className="progress-container">
                    <div className="progress-bar" style={{ width: `${Math.min((goal.achievedValue / goal.targetValue) * 100, 100)}%` }}></div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="form-label" style={{ fontSize: '0.75rem', marginBottom: 0 }}>
                {goal.managerId ? `Manager: ${goal.managerId.name}` : 'No Manager Assigned'}
              </span>
              <div className="flex gap-2">
                {goal.approvalStatus === 'approved' && goal.status !== 'completed' && (
                  <button onClick={() => setShowCheckinModal(goal._id)} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>Check-in</button>
                )}
                {['draft', 'rejected'].includes(goal.approvalStatus) && !goal.locked && (
                   <button onClick={() => handleDelete(goal._id)} className="btn btn-danger" style={{ padding: '0.25rem 0.75rem' }}><Trash2 size={16}/></button>
                )}
              </div>
            </div>
          </div>
        ))}
        {goals.length === 0 && (
          <div className="glass-card flex-col items-center justify-center text-center py-10" style={{ gridColumn: 'span 2' }}>
            <Target size={48} color="var(--text-muted)" className="mb-4" />
            <h3>No goals set yet</h3>
            <p className="form-label">Create your first goal to get started.</p>
          </div>
        )}
      </div>

      {/* Goal Creation Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <h2 className="mb-4">Create New Goal</h2>
            <form onSubmit={handleCreate}>
              <div className="form-group"><label className="form-label">Title</label><input type="text" required value={formData.title} onChange={e=>setFormData({...formData, title: e.target.value})} className="form-input"/></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group"><label className="form-label">Thrust Area</label><input type="text" required value={formData.thrustArea} onChange={e=>setFormData({...formData, thrustArea: e.target.value})} className="form-input"/></div>
                <div className="form-group"><label className="form-label">Weightage (%)</label><input type="number" min="10" max="100" required value={formData.weightage} onChange={e=>setFormData({...formData, weightage: e.target.value})} className="form-input"/></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group"><label className="form-label">Target Value</label><input type="number" required value={formData.targetValue} onChange={e=>setFormData({...formData, targetValue: e.target.value})} className="form-input"/></div>
                <div className="form-group"><label className="form-label">UoM Type</label>
                  <select value={formData.uomType} onChange={e=>setFormData({...formData, uomType: e.target.value})} className="form-select">
                    <option value="numeric">Numeric</option><option value="percentage">Percentage</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Goal</button>
                <button type="button" onClick={()=>setShowModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checkin Modal */}
      {showCheckinModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
            <h2 className="mb-4">Quarterly Check-in</h2>
            <form onSubmit={handleCheckin}>
              <div className="form-group"><label className="form-label">Quarter</label>
                <select required value={checkinData.quarter} onChange={e=>setCheckinData({...checkinData, quarter: e.target.value})} className="form-select">
                  <option value="Q1">Q1</option><option value="Q2">Q2</option><option value="Q3">Q3</option><option value="Q4">Q4</option>
                </select>
              </div>
              <div className="form-group"><label className="form-label">Actual Value Achieved</label><input type="number" required value={checkinData.actualValue} onChange={e=>setCheckinData({...checkinData, actualValue: e.target.value})} className="form-input"/></div>
              <div className="form-group"><label className="form-label">Comments</label><textarea required value={checkinData.employeeComment} onChange={e=>setCheckinData({...checkinData, employeeComment: e.target.value})} className="form-textarea" rows="3"></textarea></div>
              <div className="flex gap-4 mt-6">
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit Check-in</button>
                <button type="button" onClick={()=>setShowCheckinModal(null)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
