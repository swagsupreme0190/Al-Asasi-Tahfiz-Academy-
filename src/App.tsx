import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/auth/Login';
import Dashboard from './pages/Dashboard';
import NoticeBoard from './pages/shared/NoticeBoard';
import Results from './pages/shared/Results';
import Academic from './pages/shared/Academic';
import Attendance from './pages/shared/Attendance';
import Messages from './pages/shared/Messages';
import Fees from './pages/shared/Fees';
import UserManagement from './pages/admin/UserManagement';
import IslamicCenter from './pages/shared/IslamicCenter';
import AppShell from './components/layout/AppShell';

function ProtectedRoute({ children, role }: { children: React.ReactNode, role?: string }) {
  const { user, profile, loading, isApproved } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (!isApproved) return (
    <div className="flex flex-col items-center justify-center h-screen p-4 text-center">
      <h1 className="text-2xl font-bold text-primary">Account Pending Approval</h1>
      <p className="mt-2 text-slate-600">Your account has been created and is waiting for administrator approval. Please check back later.</p>
      <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-primary text-white rounded">Refresh Status</button>
    </div>
  );
  
  if (role && profile?.role !== role && profile?.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return <AppShell>{children}</AppShell>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/notices" element={<ProtectedRoute><NoticeBoard /></ProtectedRoute>} />
          <Route path="/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />
          <Route path="/academic" element={<ProtectedRoute><Academic /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
          <Route path="/fees" element={<ProtectedRoute><Fees /></ProtectedRoute>} />
          <Route path="/islamic" element={<ProtectedRoute><IslamicCenter /></ProtectedRoute>} />
          
          {/* Admin Only */}
          <Route path="/admin/users" element={<ProtectedRoute role="admin"><UserManagement /></ProtectedRoute>} />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
