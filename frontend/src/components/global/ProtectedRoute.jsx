import { Navigate } from 'react-router-dom';
import { getToken } from '../../services/storageService';

export default function ProtectedRoute({ children }) {
  const token = getToken();

  if (!token) {
    // Si no hay token, redirigir al login
    return <Navigate to="/login" replace />;
  }

  // Si hay token, mostrar el componente protegido
  return children;
}
