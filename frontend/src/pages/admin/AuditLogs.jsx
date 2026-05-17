import React, { useEffect, useState } from 'react';
import { getAuditLogs } from '../../services/adminService';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAuditLogs().then(data => {
      setLogs(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading audit logs...</div>;

  const getActionBadge = (action) => {
    switch (action) {
      case 'CREATE': return <Badge variant="success">CREATE</Badge>;
      case 'UPDATE': return <Badge variant="warning">UPDATE</Badge>;
      case 'DELETE': return <Badge variant="destructive">DELETE</Badge>;
      case 'APPROVE': return <Badge className="bg-emerald-600">APPROVE</Badge>;
      case 'REJECT': return <Badge variant="destructive">REJECT</Badge>;
      case 'SUBMIT': return <Badge className="bg-blue-500">SUBMIT</Badge>;
      default: return <Badge variant="outline">{action}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Audit Logs</h2>
      <p className="text-muted-foreground">Monitor organization activities and data changes.</p>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted text-muted-foreground border-b">
              <tr>
                <th className="px-6 py-3 font-medium">Timestamp</th>
                <th className="px-6 py-3 font-medium">Action</th>
                <th className="px-6 py-3 font-medium">Entity</th>
                <th className="px-6 py-3 font-medium">Performed By</th>
                <th className="px-6 py-3 font-medium">Changes</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-8 text-center text-muted-foreground">No audit logs found.</td></tr>
              ) : logs.map(log => (
                <tr key={log._id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="px-6 py-3 whitespace-nowrap text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-3">{getActionBadge(log.action)}</td>
                  <td className="px-6 py-3 font-medium">{log.entityType} <span className="text-xs text-muted-foreground block">{log.entityId}</span></td>
                  <td className="px-6 py-3">{log.performedBy?.name || 'Unknown'} <span className="text-xs text-muted-foreground block">{log.performedBy?.role}</span></td>
                  <td className="px-6 py-3 text-xs font-mono max-w-xs truncate" title={JSON.stringify(log.newValue)}>
                    {log.newValue ? JSON.stringify(log.newValue) : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}