'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { getAuditLogs } from '@/lib/api';

const ACTION_COLORS: Record<string, string> = {
  TASK_CREATED: 'bg-green-100 text-green-700',
  TASK_UPDATED: 'bg-blue-100 text-blue-700',
  TASK_DELETED: 'bg-red-100 text-red-700',
  STATUS_CHANGED: 'bg-yellow-100 text-yellow-700',
};

export default function AuditLogsPage() {
  const router = useRouter();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!stored || !token) {
      router.push('/login');
      return;
    }
    const user = JSON.parse(stored);
    if (user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const data = await getAuditLogs();
      setLogs(data);
    } catch {
      console.error('Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  const formatDetails = (details: any) => {
    if (!details) return '—';
    if (details.from && details.to)
      return `${details.from} → ${details.to}`;
    if (details.title && details.before === undefined)
      return `"${details.title}"`;
    if (details.before && details.after)
      return `"${details.before.title}" updated`;
    return JSON.stringify(details);
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Audit Logs</h1>
          <p className="text-sm text-gray-500 mt-1">
            All system actions are recorded here
          </p>
        </div>

        {logs.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 shadow-sm">
            No audit logs yet.
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Timestamp</th>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Actor</th>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Action</th>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-400 text-xs whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-700">
                      {log.actorName}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${
                          ACTION_COLORS[log.action] ||
                          'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {formatDetails(log.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}