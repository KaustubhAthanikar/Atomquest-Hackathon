import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card';

export default function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'employee', department: '', designation: '' });
  const [error, setError] = useState('');
  const { fetchCurrentUser, setToken } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const data = await registerService(formData);
      setToken(data.token);
      await fetchCurrentUser();
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
  };

  const inputClass = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  const labelClass = "text-sm font-medium leading-none";

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-lg border-muted">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold tracking-tight text-primary">AtomQuest</CardTitle>
          <CardDescription>Create your enterprise account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">{error}</div>}
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2">
                <label className={labelClass}>Full Name</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} className={inputClass} placeholder="John Doe" />
              </div>

              <div className="space-y-2 col-span-2">
                <label className={labelClass}>Email</label>
                <input type="email" name="email" required value={formData.email} onChange={handleChange} className={inputClass} placeholder="you@company.com" />
              </div>

              <div className="space-y-2 col-span-2">
                <label className={labelClass}>Password</label>
                <input type="password" name="password" required value={formData.password} onChange={handleChange} className={inputClass} placeholder="••••••••" />
              </div>

              <div className="space-y-2 col-span-2">
                <label className={labelClass}>Role</label>
                <select name="role" value={formData.role} onChange={handleChange} className={inputClass}>
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Department</label>
                <input type="text" name="department" value={formData.department} onChange={handleChange} className={inputClass} placeholder="Engineering" />
              </div>

              <div className="space-y-2">
                <label className={labelClass}>Designation</label>
                <input type="text" name="designation" value={formData.designation} onChange={handleChange} className={inputClass} placeholder="Developer" />
              </div>
            </div>

            <Button type="submit" className="w-full mt-4">Register Account</Button>
          </form>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="text-primary hover:underline">Sign In</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}