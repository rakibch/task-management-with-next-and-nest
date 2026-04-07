const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  return res.json();
}

// Auth
export const login = (email: string, password: string) =>
  request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

// Tasks
export const getTasks = () => request('/tasks');

export const createTask = (data: {
  title: string;
  description?: string;
  assignedUserId?: string;
}) => request('/tasks', { method: 'POST', body: JSON.stringify(data) });

export const updateTask = (
  id: string,
  data: { title?: string; description?: string; assignedUserId?: string },
) => request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) });

export const updateTaskStatus = (id: string, status: string) =>
  request(`/tasks/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

export const deleteTask = (id: string) =>
  request(`/tasks/${id}`, { method: 'DELETE' });

// Users
export const getUsers = () => request('/users');

// Audit Logs
export const getAuditLogs = () => request('/audit-logs');