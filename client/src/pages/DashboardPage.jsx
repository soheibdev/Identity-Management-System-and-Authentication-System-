import { useAuth } from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import FacultyDashboard from './FacultyDashboard';
import StudentDashboard from './StudentDashboard';

export default function DashboardPage() {
  const { currentUser } = useAuth();
  
  const role = currentUser?.role || currentUser?.userType || 'student';

  if (role === 'admin') return <AdminDashboard />;
  if (role === 'faculty') return <FacultyDashboard />;
  return <StudentDashboard />;
}
