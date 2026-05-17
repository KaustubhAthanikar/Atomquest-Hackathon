import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGoalStore } from '../../store/goalStore';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';

export default function CreateGoal() {
  const { createGoal, goals, fetchGoals } = useGoalStore();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    thrustArea: '',
    uomType: 'numeric',
    measurementDirection: 'max',
    targetValue: '',
    weightage: 10
  });

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const currentWeightage = goals.reduce((acc, g) => acc + g.weightage, 0);
  const remainingWeightage = 100 - currentWeightage;
  const isOverWeightage = currentWeightage + Number(formData.weightage) > 100;
  const isMaxGoalsReached = goals.length >= 8;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isOverWeightage || isMaxGoalsReached) return;
    
    try {
      await createGoal({
        ...formData,
        targetValue: Number(formData.targetValue),
        weightage: Number(formData.weightage)
      });
      navigate('/employee/goals');
    } catch (error) {
      alert(error.message);
    }
  };

  const inputClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  const labelClass = "text-sm font-medium leading-none mb-2 block";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Create Goal</h2>
        <div className="text-right">
          <p className="text-sm font-medium text-muted-foreground mb-1">Live Weightage Tracker</p>
          <div className="flex items-center gap-2">
            <Progress value={currentWeightage + Number(formData.weightage)} className={`w-32 ${isOverWeightage ? 'bg-destructive' : ''}`} />
            <span className={`font-bold ${isOverWeightage ? 'text-destructive' : ''}`}>
              {currentWeightage + Number(formData.weightage)}/100
            </span>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Goal Details</CardTitle>
        </CardHeader>
        <CardContent>
          {isMaxGoalsReached && (
            <div className="mb-4 p-3 bg-amber-500/10 text-amber-600 rounded-md">
              You have reached the maximum limit of 8 goals.
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className={labelClass}>Title</label>
              <input type="text" name="title" required value={formData.title} onChange={handleChange} className={inputClass} placeholder="Increase quarterly sales" disabled={isMaxGoalsReached}/>
            </div>

            <div className="space-y-2">
              <label className={labelClass}>Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} className={`${inputClass} h-20 py-2`} placeholder="Detailed description of the goal" disabled={isMaxGoalsReached}/>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className={labelClass}>Thrust Area</label>
                <input type="text" name="thrustArea" required value={formData.thrustArea} onChange={handleChange} className={inputClass} disabled={isMaxGoalsReached}/>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Weightage (%) - Min 10%</label>
                <input type="number" min="10" max={remainingWeightage > 10 ? remainingWeightage : 10} name="weightage" required value={formData.weightage} onChange={handleChange} className={`${inputClass} ${isOverWeightage ? 'border-destructive' : ''}`} disabled={isMaxGoalsReached}/>
                {isOverWeightage && <p className="text-xs text-destructive">Exceeds remaining weightage ({remainingWeightage}%)</p>}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className={labelClass}>UoM Type</label>
                <select name="uomType" value={formData.uomType} onChange={handleChange} className={inputClass} disabled={isMaxGoalsReached}>
                  <option value="numeric">Numeric</option>
                  <option value="percentage">Percentage</option>
                  <option value="timeline">Timeline</option>
                  <option value="zero">Zero-based</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Direction</label>
                <select name="measurementDirection" value={formData.measurementDirection} onChange={handleChange} className={inputClass} disabled={isMaxGoalsReached}>
                  <option value="max">Maximize (Higher is better)</option>
                  <option value="min">Minimize (Lower is better)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className={labelClass}>Target Value</label>
                <input type="number" name="targetValue" required value={formData.targetValue} onChange={handleChange} className={inputClass} disabled={isMaxGoalsReached}/>
              </div>
            </div>

            <div className="pt-4 flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => navigate('/employee/goals')}>Cancel</Button>
              <Button type="submit" disabled={isOverWeightage || isMaxGoalsReached}>Create Draft Goal</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}