import { Navigate } from 'react-router-dom';
import { getToken } from '../../services/storageService';

export default function PublicRoute({ children }) {
  const token = getToken();

  if (token) {
    // Si ya está logueado, redirigir a subjects
    return <Navigate to="/subjects" replace />;
  }

  // Si no está logueado, mostrar el componente público (login)
  return children;
}
