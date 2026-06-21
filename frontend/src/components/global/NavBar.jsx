import { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Chip } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { removeToken, getUserFromToken } from '../../services/storageService';
import LoadingScreen from './LoadingScreen';

export default function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getUserFromToken();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    setLoggingOut(true);
    setTimeout(() => {
      removeToken();
      navigate('/login');
    }, 2000);
  };

  if (loggingOut) return <LoadingScreen message="Cerrando sesión..." />;

  const capitalize = (str = '') => str.charAt(0).toUpperCase() + str.slice(1);
  const canSeeUsers = currentUser?.role === 'admin' || currentUser?.role === 'teacher';

  const roleColors = {
    admin: '#ef4444',
    teacher: '#f59e0b',
    student: '#22c55e',
  };

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar
      position="static"
      sx={{
        background: 'linear-gradient(90deg, #050d1a 0%, #0A1A2F 60%, #0f2444 100%)',
        boxShadow: '0 2px 20px rgba(0,0,0,0.4)',
      }}
    >
      <Toolbar sx={{ py: 0.5 }}>
        <Box sx={{ flexGrow: 1 }}>
          <img
            src="/educate-logo.png"
            alt="Educate Logo"
            style={{ height: '100px', verticalAlign: 'middle', marginLeft: '4px' }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {currentUser && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 1 }}>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)' }}>
                {currentUser.name}
              </Typography>
              <Chip
                label={capitalize(currentUser.role)}
                size="small"
                sx={{
                  bgcolor: roleColors[currentUser.role] || '#6b7280',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                  height: 22,
                }}
              />
            </Box>
          )}

          <Button
            color="inherit"
            component={Link}
            to="/home"
            sx={{
              borderRadius: 2,
              px: 2,
              textTransform: 'none',
              fontWeight: isActive('/home') ? 700 : 400,
              backgroundColor: isActive('/home') ? 'rgba(59,130,246,0.2)' : 'transparent',
              borderBottom: isActive('/home') ? '2px solid #3b82f6' : '2px solid transparent',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.08)' },
            }}
          >
            Home
          </Button>

          <Button
            color="inherit"
            component={Link}
            to="/subjects"
            sx={{
              borderRadius: 2,
              px: 2,
              textTransform: 'none',
              fontWeight: isActive('/subjects') ? 700 : 400,
              backgroundColor: isActive('/subjects') ? 'rgba(59,130,246,0.2)' : 'transparent',
              borderBottom: isActive('/subjects') ? '2px solid #3b82f6' : '2px solid transparent',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.08)' },
            }}
          >
            Materias
          </Button>

          {canSeeUsers && (
            <Button
              color="inherit"
              component={Link}
              to="/users"
              sx={{
                borderRadius: 2,
                px: 2,
                textTransform: 'none',
                fontWeight: isActive('/users') ? 700 : 400,
                backgroundColor: isActive('/users') ? 'rgba(59,130,246,0.2)' : 'transparent',
                borderBottom: isActive('/users') ? '2px solid #3b82f6' : '2px solid transparent',
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.08)' },
              }}
            >
              Usuarios
            </Button>
          )}

          <Button
            onClick={handleLogout}
            variant="outlined"
            sx={{
              ml: 1,
              borderRadius: 2,
              px: 2,
              textTransform: 'none',
              color: 'rgba(255,255,255,0.85)',
              borderColor: 'rgba(255,255,255,0.3)',
              '&:hover': {
                borderColor: '#ef4444',
                color: '#ef4444',
                backgroundColor: 'rgba(239,68,68,0.08)',
              },
            }}
          >
            Cerrar Sesión
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
