import Layout from '../components/Layout/Layout';
import UserForm from '../components/Identity/UserForm';
import { useToast } from '../components/common/Toast';
import { useNavigate } from 'react-router-dom';

export default function CreateUserPage() {
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSuccess = (user) => {
    addToast(`User ${user.firstName} ${user.lastName} created (ID: ${user.id})`, 'success');
    navigate('/users');
  };

  return (
    <Layout title="Create New User">
      <div className="card">
        <div className="card-header"><h3>➕ New User Identity</h3></div>
        <div className="card-body">
          <UserForm onSuccess={handleSuccess} />
        </div>
      </div>
    </Layout>
  );
}
