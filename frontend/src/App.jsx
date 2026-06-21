import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Container } from '@mui/material';
import { Toaster } from 'sonner';
import NavBar from './components/global/NavBar';
import SubjectsList from './views/SubjectsList';
import UsersList from './views/UsersList';
import Login from './views/Login';
import Home from './views/Home';
import CreateUser from './views/CreateUser';
import ProtectedRoute from './components/global/ProtectedRoute';
import PublicRoute from './components/global/PublicRoute';

function AppContent() {
  const location = useLocation();
  const showNavBar = location.pathname !== '/login' && location.pathname !== '/create-user';

  return (
    <>
      {showNavBar && <NavBar />}
      <Routes>
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/create-user" element={<PublicRoute><CreateUser /></PublicRoute>} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/subjects" element={<ProtectedRoute><Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}><SubjectsList /></Container></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute><Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}><UsersList /></Container></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toaster position="bottom-right" richColors />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}


