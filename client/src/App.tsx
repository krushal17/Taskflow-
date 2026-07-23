import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { initializeAuth } from './features/auth/authSlice';
import { AuthLayout } from './components/AuthLayout';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { TaskListPage } from './features/tasks/pages/TaskListPage';
import { TaskCreatePage } from './features/tasks/pages/TaskCreatePage';
import { TaskDetailPage } from './features/tasks/pages/TaskDetailPage';
import { TaskEditPage } from './features/tasks/pages/TaskEditPage';
import { AnalyticsPage } from './features/analytics/AnalyticsPage';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ToastProvider } from './components/Toast';
import { CommandPalette } from './components/CommandPalette';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

export default function App() {
  const dispatch = useAppDispatch();
  const { darkMode } = useAppSelector((state) => state.ui);
  const { isInitialized } = useAppSelector((state) => state.auth);
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  useKeyboardShortcuts([
    { key: 'k', ctrl: true, handler: () => setCommandOpen((p) => !p) },
  ]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <ToastProvider>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/tasks" element={<TaskListPage />} />
            <Route path="/tasks/new" element={<TaskCreatePage />} />
            <Route path="/tasks/:id" element={<TaskDetailPage />} />
            <Route path="/tasks/:id/edit" element={<TaskEditPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/tasks" replace />} />
      </Routes>
      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
    </ToastProvider>
  );
}
