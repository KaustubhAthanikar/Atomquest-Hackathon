import React, { useEffect, useState } from 'react';
import { useGoalStore } from '../../store/goalStore';
import * as goalService from '../../services/goalService';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Button } from '../../components/ui/button';
import { MessageSquare } from 'lucide-react';

export default function TeamGoals() {
  const { goals, fetchGoals } = useGoalStore();
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [managerComment, setManagerComment] = useState('');
  const [selectedQuarter, setSelectedQuarter] = useState('Q1');

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const activeGoals = goals.filter(g => g.approvalStatus === 'approved');

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!selectedGoal) return;
    try {
      await goalService.addManagerCheckinComment(selectedGoal._id, { quarter: selectedQuarter, managerComment });
      setManagerComment('');
      fetchGoals();
      // Update selected goal data locally for immediate view
      setSelectedGoal(goals.find(g => g._id === selectedGoal._id));
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Team Goals</h2>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          {activeGoals.length === 0 ? (
            <Card><CardContent className="p-6 text-center text-muted-foreground">No active team goals.</CardContent></Card>
          ) : activeGoals.map(goal => {
            const progress = Math.min((goal.achievedValue / goal.targetValue) * 100, 100);
            return (
              <Card key={goal._id} className={`cursor-pointer hover:border-primary ${selectedGoal?._id === goal._id ? 'border-primary ring-1 ring-primary' : ''}`} onClick={() => setSelectedGoal(goal)}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold">{goal.title}</h4>
                      <p className="text-xs text-muted-foreground">{goal.employeeId?.name || 'Unknown'}</p>
                    </div>
                    <Badge variant={goal.status === 'completed' ? 'success' : 'outline'}>{goal.status.replace('_', ' ')}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={progress} className="h-2 flex-1" />
                    <span className="text-xs text-muted-foreground w-12 text-right">{goal.achievedValue} / {goal.targetValue}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div>
          {selectedGoal ? (
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Quarterly Review: {selectedGoal.employeeId?.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-2">Check-in History</h4>
                  {selectedGoal.quarterlyUpdates?.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No updates logged yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {selectedGoal.quarterlyUpdates?.map((update, i) => (
                        <div key={i} className="bg-muted p-3 rounded-md text-sm space-y-2">
                          <div className="flex justify-between font-semibold">
                            <span className="text-primary">{update.quarter} Update</span>
                            <span>Actual: {update.actualValue}</span>
                          </div>
                          <div>
                            <span className="text-xs font-medium text-muted-foreground">Employee Comment:</span>
                            <p>{update.employeeComment}</p>
                          </div>
                          {update.managerComment && (
                            <div className="bg-background p-2 rounded border border-l-4 border-l-primary mt-2">
                              <span className="text-xs font-medium text-muted-foreground">Your Feedback:</span>
                              <p>{update.managerComment}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-semibold mb-2 flex items-center gap-2"><MessageSquare className="w-4 h-4"/> Add Manager Feedback</h4>
                  <form onSubmit={handleAddComment} className="space-y-4">
                    <select value={selectedQuarter} onChange={e => setSelectedQuarter(e.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="Q1">Q1</option>
                      <option value="Q2">Q2</option>
                      <option value="Q3">Q3</option>
                      <option value="Q4">Q4</option>
                    </select>
                    <textarea 
                      required value={managerComment} onChange={e => setManagerComment(e.target.value)} 
                      className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" 
                      placeholder="Add structured feedback for this quarter..."
                    />
                    <Button type="submit" className="w-full">Submit Feedback</Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="sticky top-20">
              <CardContent className="p-10 text-center text-muted-foreground">
                Select a team member's goal to view check-ins and provide feedback.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}