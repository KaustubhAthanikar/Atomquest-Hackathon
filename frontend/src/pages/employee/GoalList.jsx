import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGoalStore } from '../../store/goalStore';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Trash2, Send, Plus } from 'lucide-react';

export default function GoalList() {
  const { goals, fetchGoals, submitAllGoals, deleteGoal } = useGoalStore();

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const totalWeightage = goals.reduce((acc, g) => acc + g.weightage, 0);
  const canSubmit = totalWeightage === 100 && goals.some(g => ['draft', 'rejected'].includes(g.approvalStatus));

  const getStatusBadge = (approval) => {
    switch (approval) {
      case 'approved': return <Badge variant="success">Approved</Badge>;
      case 'submitted': return <Badge variant="warning">Submitted</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      default: return <Badge variant="outline">Draft</Badge>;
    }
  };

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this draft goal?")) {
      deleteGoal(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">My Goals</h2>
        <div className="flex space-x-2">
          {canSubmit && (
            <Button onClick={submitAllGoals} className="bg-emerald-600 hover:bg-emerald-700">
              <Send className="w-4 h-4 mr-2" /> Submit for Approval
            </Button>
          )}
          <Link to="/employee/goals/create">
            <Button><Plus className="w-4 h-4 mr-2" /> New Goal</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Goal Sheet</CardTitle>
          <div className="flex items-center gap-2 text-sm font-medium">
            <span>Total Weightage:</span>
            <span className={`${totalWeightage === 100 ? 'text-emerald-600' : totalWeightage > 100 ? 'text-destructive' : 'text-amber-600'}`}>
              {totalWeightage}%
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground border-b">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium text-center">Weightage</th>
                  <th className="px-4 py-3 font-medium text-center">Status</th>
                  <th className="px-4 py-3 font-medium text-center">Approval</th>
                  <th className="px-4 py-3 font-medium text-center w-1/4">Progress</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {goals.length === 0 ? (
                  <tr><td colSpan="6" className="px-4 py-8 text-center text-muted-foreground">No goals found. Create your first goal!</td></tr>
                ) : goals.map(goal => {
                  const isLocked = ['submitted', 'approved'].includes(goal.approvalStatus);
                  const progress = Math.min((goal.achievedValue / goal.targetValue) * 100, 100);
                  
                  return (
                    <tr key={goal._id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 font-medium">{goal.title}</td>
                      <td className="px-4 py-3 text-center">{goal.weightage}%</td>
                      <td className="px-4 py-3 text-center capitalize text-muted-foreground">{goal.status.replace('_', ' ')}</td>
                      <td className="px-4 py-3 text-center">{getStatusBadge(goal.approvalStatus)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Progress value={progress || 0} className="w-full h-2" />
                          <span className="text-xs text-muted-foreground w-8 text-right">{Math.round(progress || 0)}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          disabled={isLocked}
                          onClick={() => handleDelete(goal._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}