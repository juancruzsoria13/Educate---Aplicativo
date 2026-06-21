import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingScreen({ message = 'Cargando...' }) {
  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        background: 'linear-gradient(135deg, #0A1A2F 0%, #162850 50%, #1e3a72 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        zIndex: 9999,
      }}
    >
      <CircularProgress size={64} thickness={3} sx={{ color: '#3b82f6' }} />
      <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500, letterSpacing: 0.5 }}>
        {message}
      </Typography>
    </Box>
  );
}
