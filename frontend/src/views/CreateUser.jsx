import { useNavigate } from 'react-router-dom';
import UserForm from '../components/users/UserForm';
import { Box, Typography, Link } from '@mui/material';

export default function CreateUser() {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/login');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0A1A2F 0%, #162850 50%, #1e3a72 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 600 }}>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{ color: 'white', mb: 1, textAlign: 'center' }}
        >
          Crear cuenta
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: 'rgba(255,255,255,0.65)', mb: 3, textAlign: 'center' }}
        >
          Completá el formulario para registrarte en Educate
        </Typography>

        <UserForm onSuccess={handleSuccess} />

        <Box sx={{ textAlign: 'center', mt: 2 }}>
          <Link
            component="button"
            type="button"
            variant="body2"
            onClick={() => navigate('/login')}
            sx={{ color: 'rgba(255,255,255,0.7)', cursor: 'pointer', '&:hover': { color: 'white' } }}
          >
            ¿Ya tenés cuenta? Iniciá sesión
          </Link>
        </Box>
      </Box>
    </Box>
  );
}
