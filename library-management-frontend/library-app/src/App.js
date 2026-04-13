import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider }         from './context/ToastContext';

import AppShell    from './components/AppShell';
import LoginPage   from './pages/LoginPage';
import Dashboard   from './pages/Dashboard';
import BooksPage   from './pages/BooksPage';
import StudentsPage from './pages/StudentsPage';

function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh' }}><div className="spinner spinner-dark" /></div>;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
            <Route path="/" element={<RequireAuth><AppShell /></RequireAuth>}>
              <Route index          element={<Dashboard />} />
              <Route path="books"   element={<BooksPage />} />
              <Route path="students" element={<StudentsPage />} />
              <Route path="*"       element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
