import { apiFetch } from './API';

export const getSubjects = () => apiFetch('/subjects');

export const createSubject = (payload) =>
  apiFetch('/subjects', { method: 'POST', body: JSON.stringify(payload) });

export const updateSubject = (id, payload) =>
  apiFetch(`/subjects/${id}`, { method: 'PUT', body: JSON.stringify(payload) });

export const deleteSubject = (id) =>
  apiFetch(`/subjects/${id}`, { method: 'DELETE' });

export const enrollStudent = (subjectId, studentId) =>
  apiFetch('/subjects/enroll', { method: 'POST', body: JSON.stringify({ subjectId, studentId }) });
