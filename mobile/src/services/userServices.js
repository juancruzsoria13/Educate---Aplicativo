import { apiFetch } from './API';

export const login = (email, password) =>
  apiFetch('/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const getUsers = () => apiFetch('/users');

export const createUser = (payload) =>
  apiFetch('/users', { method: 'POST', body: JSON.stringify(payload) });

export const registerUser = (payload) =>
  apiFetch('/register', { method: 'POST', body: JSON.stringify(payload) });

export const updateUser = (id, payload) =>
  apiFetch(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) });

export const deleteUser = (id) =>
  apiFetch(`/users/${id}`, { method: 'DELETE' });
