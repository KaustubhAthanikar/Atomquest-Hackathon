import React, { useEffect, useState } from 'react';
import { useGoalStore } from '../../store/goalStore';
import * as goalService from '../../services/goalService';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { CheckCircle, XCircle, FileEdit } from 'lucide-react';

export default function Approvals() {
  const { goals, fetchGoals } = useGoalStore();
  const [editingGoal, setEditingGoal] = useState(null);
  const [editForm, setEditForm] = useState({ targetValue: '', weightage: '' });

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const pendingGoals = goals.filter(g => g.approvalStatus === 'submitted');

  const handleApprove = async (id) => {
    try {
      await goalService.approveGoal(id);
      fetchGoals();
    } catch (err) { alert(err.message); }
  };

  const handleReject = async (id) => {
    try {
      await goalService.rejectGoal(id);
      fetchGoals();
    } catch (err) { alert(err.message); }
  };

  const startEdit = (goal) => {
    setEditingGoal(goal._id);
    setEditForm({ targetValue: goal.targetValue, weightage: goal.weightage });
  };

  const handleSaveEdit = async (id) => {
    try {
      await goalService.updateGoal(id, { targetValue: Number(editForm.targetValue), weightage: Number(editForm.weightage) });
      setEditingGoal(null);
      fetchGoals();
    } catch (err) { alert(err.message); }
  };

  const inputClass = "flex h-8 w-24 rounded-md border border-input bg-background px-2 text-sm";

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Approval Queue</h2>

      <div className="grid gap-4">
        {pendingGoals.length === 0 ? (
          <Card><CardContent className="p-6 text-center text-muted-foreground">No pending approvals in your queue.</CardContent></Card>
        ) : pendingGoals.map(goal => (
          <Card key={goal._id} className="overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between p-6">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-lg">{goal.title}</h3>
                  <Badge variant="warning">Pending Review</Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Employee:</span> {goal.employeeId?.name || 'Unknown'} • 
                  <span className="ml-2 font-medium text-foreground">Thrust Area:</span> {goal.thrustArea}
                </div>
                
                {editingGoal === goal._id ? (
                  <div className="flex items-center gap-4 mt-4 bg-muted/50 p-3 rounded-md">
                    <div className="space-y-1">
                      <label className="text-xs font-medium">Target ({goal.uomType})</label>
                      <input type="number" value={editForm.targetValue} onChange={e => setEditForm({...editForm, targetValue: e.target.value})} className={inputClass}/>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium">Weightage (%)</label>
                      <input type="number" value={editForm.weightage} onChange={e => setEditForm({...editForm, weightage: e.target.value})} className={inputClass}/>
                    </div>
                    <div className="mt-5 space-x-2">
                      <Button size="sm" onClick={() => handleSaveEdit(goal._id)}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingGoal(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-6 mt-4">
                    <div><span className="text-xs text-muted-foreground block">Target</span><span className="font-medium">{goal.targetValue} {goal.uomType}</span></div>
                    <div><span className="text-xs text-muted-foreground block">Weightage</span><span className="font-medium">{goal.weightage}%</span></div>
                    <Button variant="ghost" size="sm" onClick={() => startEdit(goal)} className="h-8 ml-auto text-primary"><FileEdit className="w-4 h-4 mr-2"/> Edit Inline</Button>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-3 mt-4 md:mt-0 md:ml-6 pl-6 md:border-l">
                <Button className="bg-emerald-600 hover:bg-emerald-700 w-full md:w-auto" onClick={() => handleApprove(goal._id)}>
                  <CheckCircle className="w-4 h-4 mr-2"/> Approve
                </Button>
                <Button variant="destructive" className="w-full md:w-auto" onClick={() => handleReject(goal._id)}>
                  <XCircle className="w-4 h-4 mr-2"/> Reject
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}