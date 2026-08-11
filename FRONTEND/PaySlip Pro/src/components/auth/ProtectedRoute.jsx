import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    window.location.href = '/login';
    return null;
  }

  if (roles && !roles.includes(user.role)) {
    const redirectMap = {
      SUPER_ADMIN: '/admin/dashboard',
      FINANCE: '/finance/dashboard',
      KARYAWAN: '/employee/dashboard',
    };
    window.location.href = redirectMap[user.role] || '/';
    return null;
  }

  return children;
}
