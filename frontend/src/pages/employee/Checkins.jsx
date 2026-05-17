import React, { useEffect, useState } from 'react';
import { useGoalStore } from '../../store/goalStore';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Activity, PlusCircle } from 'lucide-react';

export default function Checkins() {
  const { goals, fetchGoals, addCheckin } = useGoalStore();
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [formData, setFormData] = useState({ quarter: 'Q1', actualValue: '', employeeComment: '' });

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const activeGoals = goals.filter(g => g.approvalStatus === 'approved');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedGoal) return;
    try {
      await addCheckin(selectedGoal, {
        ...formData,
        actualValue: Number(formData.actualValue)
      });
      setSelectedGoal(null);
      setFormData({ quarter: 'Q1', actualValue: '', employeeComment: '' });
    } catch (err) {
      alert(err.message);
    }
  };

  const inputClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Quarterly Check-ins</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Side: Goal Selection */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Select a Goal to Update</h3>
          {activeGoals.length === 0 ? (
            <Card><CardContent className="p-6 text-center text-muted-foreground">No approved goals ready for check-in.</CardContent></Card>
          ) : (
            activeGoals.map(goal => {
              const progress = Math.min((goal.achievedValue / goal.targetValue) * 100, 100);
              const isSelected = selectedGoal === goal._id;
              
              return (
                <Card 
                  key={goal._id} 
                  className={`cursor-pointer transition-all hover:border-primary/50 ${isSelected ? 'border-primary ring-1 ring-primary' : ''}`}
                  onClick={() => setSelectedGoal(goal._id)}
                >
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">{goal.title}</h4>
                      <Badge variant={goal.status === 'completed' ? 'success' : 'outline'}>{goal.status.replace('_', ' ')}</Badge>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Progress value={progress} className="h-2 flex-1" />
                      <span className="text-xs text-muted-foreground w-12 text-right">{goal.achievedValue} / {goal.targetValue}</span>
                    </div>
                    
                    {/* Timeline UI for previous checkins */}
                    {goal.quarterlyUpdates && goal.quarterlyUpdates.length > 0 && (
                      <div className="mt-4 pt-3 border-t text-sm">
                        <p className="text-xs font-medium text-muted-foreground mb-2">Update History</p>
                        <div className="flex gap-2 flex-wrap">
                          {goal.quarterlyUpdates.map((update, i) => (
                            <div key={i} className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-xs">
                              <span className="font-semibold text-primary">{update.quarter}:</span> 
                              <span>{update.actualValue}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Right Side: Update Form */}
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" /> Log Update
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedGoal ? (
                <div className="text-center py-10 text-muted-foreground">
                  Select a goal from the left to log an update.
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="p-3 bg-muted rounded-md mb-4">
                    <p className="text-sm font-medium">Currently updating:</p>
                    <p className="text-sm text-primary">{activeGoals.find(g => g._id === selectedGoal)?.title}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Quarter</label>
                      <select required value={formData.quarter} onChange={e => setFormData({...formData, quarter: e.target.value})} className={inputClass}>
                        <option value="Q1">Q1</option>
                        <option value="Q2">Q2</option>
                        <option value="Q3">Q3</option>
                        <option value="Q4">Q4</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Actual Value</label>
                      <input type="number" required value={formData.actualValue} onChange={e => setFormData({...formData, actualValue: e.target.value})} className={inputClass} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Employee Comments</label>
                    <textarea required value={formData.employeeComment} onChange={e => setFormData({...formData, employeeComment: e.target.value})} className={`${inputClass} h-24 py-2`} placeholder="Explain your progress..." />
                  </div>

                  <Button type="submit" className="w-full"><PlusCircle className="w-4 h-4 mr-2"/> Submit Update</Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}