import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';

export function AuthLayout() {
  const { isAuthenticated, isInitialized } = useAppSelector((state) => state.auth);

  if (isInitialized && isAuthenticated) {
    return <Navigate to="/tasks" replace />;
  }

  return (
    <div className="min-h-screen bg-(--color-bg-secondary) flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-(--color-text)">Task Manager</h1>
          <p className="text-(--color-text-secondary) text-sm mt-1">Manage your tasks efficiently</p>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
