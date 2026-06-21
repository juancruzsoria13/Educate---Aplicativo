import { apiFetch } from './API';

export const getUsers = () => apiFetch('/users');
export const createUser = (payload) =>
  apiFetch('/users', { method: 'POST', body: JSON.stringify(payload) });
export const registerUser = (payload) =>
  apiFetch('/register', { method: 'POST', body: JSON.stringify(payload) });
export const updateUser = (userId, payload) =>
  apiFetch(`/users/${userId}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteUser = (userId) =>
  apiFetch(`/users/${userId}`, { method: 'DELETE' });

export const login = async (email, password) => {
  return apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
};