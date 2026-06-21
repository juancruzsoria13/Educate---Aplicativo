import { API_BASE_URL } from '../config/URLs';
import { getToken } from './storageService';

export async function apiFetch(path, options = {}) {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  
  // Incluir el token JWT en todas las peticiones si existe
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers,
    ...options
  });
  
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Error en la solicitud');
  return data;
}