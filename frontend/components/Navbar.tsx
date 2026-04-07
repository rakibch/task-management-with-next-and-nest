'use client';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const user =
    typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user') || '{}')
      : {};

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const navLink = (href: string, label: string) => (
    <button
      onClick={() => router.push(href)}
      className={`text-sm font-medium px-3 py-1.5 rounded-lg transition ${
        pathname === href
          ? 'bg-blue-100 text-blue-700'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      {label}
    </button>
  );

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <span className="font-bold text-gray-800 text-base">TaskManager</span>
        <div className="flex gap-1">
          {navLink('/dashboard', 'Dashboard')}
          {user?.role === 'admin' && navLink('/audit-logs', 'Audit Logs')}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">
          {user?.name}
          <span
            className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${
              user?.role === 'admin'
                ? 'bg-purple-100 text-purple-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {user?.role}
          </span>
        </span>
        <button
          onClick={logout}
          className="text-sm text-red-500 hover:text-red-700 font-medium"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}