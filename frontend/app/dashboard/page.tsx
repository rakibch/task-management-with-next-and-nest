'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import TaskModal from '@/components/TaskModal';
import {
  getTasks,
  getUsers,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
} from '@/lib/api';

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  DONE: 'bg-green-100 text-green-700',
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!stored || !token) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(stored);
    setUser(parsedUser);
    fetchData(parsedUser);
  }, []);

  const fetchData = async (u: any) => {
    try {
      const taskData = await getTasks();
      setTasks(taskData);
      if (u?.role === 'admin') {
        const userData = await getUsers();
        setUsers(userData);
      }
    } catch {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data: any) => {
    await createTask(data);
    setShowModal(false);
    fetchData(user);
  };

  const handleEdit = async (data: any) => {
    await updateTask(editTask.id, data);
    setEditTask(null);
    fetchData(user);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    await deleteTask(id);
    fetchData(user);
  };

  const handleStatusChange = async (id: string, status: string) => {
    await updateTaskStatus(id, status);
    fetchData(user);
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
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {user?.role === 'admin' ? 'Admin Dashboard' : 'My Tasks'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {user?.role === 'admin'
                ? 'Manage all tasks and assignments'
                : 'View and update your assigned tasks'}
            </p>
          </div>
          {user?.role === 'admin' && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              + Create Task
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {tasks.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-gray-400 shadow-sm">
            No tasks found.
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Title</th>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Description</th>
                  {user?.role === 'admin' && (
                    <th className="text-left px-6 py-3 text-gray-600 font-medium">Assignee</th>
                  )}
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Status</th>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Updated</th>
                  <th className="text-left px-6 py-3 text-gray-600 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">
                      {task.title}
                    </td>
                    <td className="px-6 py-4 text-gray-500 max-w-xs truncate">
                      {task.description || '—'}
                    </td>
                    {user?.role === 'admin' && (
                      <td className="px-6 py-4 text-gray-600">
                        {task.assignedUser?.name || '—'}
                      </td>
                    )}
                    <td className="px-6 py-4">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(task.id, e.target.value)
                        }
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${STATUS_COLORS[task.status]}`}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="DONE">DONE</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs">
                      {new Date(task.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {user?.role === 'admin' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditTask(task)}
                            className="text-blue-600 hover:underline text-xs"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(task.id)}
                            className="text-red-500 hover:underline text-xs"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <TaskModal
          users={users}
          onClose={() => setShowModal(false)}
          onSubmit={handleCreate}
        />
      )}

      {editTask && (
        <TaskModal
          users={users}
          task={editTask}
          onClose={() => setEditTask(null)}
          onSubmit={handleEdit}
        />
      )}
    </div>
  );
}