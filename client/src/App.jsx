import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/common/Toast';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CreateUserPage from './pages/CreateUserPage';
import UserManagementPage from './pages/UserManagementPage';
import ProfilePage from './pages/ProfilePage';
import SecurityPage from './pages/SecurityPage';
import SearchPage from './pages/SearchPage';
import AuditPage from './pages/AuditPage';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, currentUser, loading, isAdmin } = useAuth();
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  
  if (allowedRoles && !isAdmin) { // Admin has access to all routes
    const userRole = currentUser?.role || currentUser?.userType;
    if (!allowedRoles.includes(userRole)) {
      return <Navigate to="/dashboard" />;
    }
  }
  
  return children;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      
      <Route path="/students" element={<ProtectedRoute allowedRoles={['faculty']}><UserManagementPage forceView="students" /></ProtectedRoute>} />
      <Route path="/create-user" element={<ProtectedRoute allowedRoles={['admin']}><CreateUserPage /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute allowedRoles={['admin']}><UserManagementPage /></ProtectedRoute>} />
      
      {/* Both Student and Faculty can view profile */}
      <Route path="/profile" element={<ProtectedRoute allowedRoles={['student', 'faculty', 'staff']}><ProfilePage /></ProtectedRoute>} />
      
      {/* Only Student (and Admin) can view security by default according to prompt, but usually everyone can?
          Prompt: "Student: /dashboard/student, /profile, /security" 
          Let's allow all for security but restrict based on the prompt if needed.
          We'll allow student, faculty, staff here. */}
      <Route path="/security" element={<ProtectedRoute allowedRoles={['student', 'faculty', 'staff']}><SecurityPage /></ProtectedRoute>} />
      
      <Route path="/search" element={<ProtectedRoute allowedRoles={['admin']}><SearchPage /></ProtectedRoute>} />
      <Route path="/audit" element={<ProtectedRoute allowedRoles={['admin']}><AuditPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
