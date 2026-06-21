import { useState } from 'react';
import {
  TextField, Button, Card, CardContent, Typography, Box, Link, InputAdornment,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import { login } from '../services/userServices';
import { saveToken } from '../services/storageService';
import { useNavigate } from 'react-router-dom';
import LoadingScreen from '../components/global/LoadingScreen';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await login(email, password);
      saveToken(response.token);
      setLoading(true);
      setTimeout(() => navigate('/home'), 2000);
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    }
  };

  if (loading) return <LoadingScreen message="Iniciando sesión..." />;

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
      <Card
        sx={{
          maxWidth: 420,
          width: '100%',
          borderRadius: 3,
          boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h4" fontWeight={700} color="#0A1A2F" gutterBottom>
              Bienvenido
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Iniciá sesión en tu cuenta de Educate
            </Typography>
          </Box>

          <form onSubmit={handleSubmit} autoComplete="off">
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              }}
            />

            {error && (
              <Box sx={{ mt: 1.5, p: 1.5, bgcolor: '#fff0f0', borderRadius: 1, border: '1px solid #fca5a5' }}>
                <Typography color="error" variant="body2">{error}</Typography>
              </Box>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 600,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                boxShadow: '0 4px 15px rgba(37,99,235,0.4)',
                textTransform: 'none',
                '&:hover': {
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  boxShadow: '0 6px 20px rgba(37,99,235,0.5)',
                },
              }}
            >
              Ingresar
            </Button>

            <Box sx={{ mt: 2.5, textAlign: 'center' }}>
              <Link
                component="button"
                type="button"
                variant="body2"
                onClick={() => navigate('/create-user')}
                sx={{ cursor: 'pointer', color: '#2563eb', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                ¿No tenés cuenta? Registrate
              </Link>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}
