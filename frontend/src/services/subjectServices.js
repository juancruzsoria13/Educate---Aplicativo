import { apiFetch } from './API';

export const getSubjects = () => apiFetch('/subjects');
export const createSubject = (payload) =>
  apiFetch('/subjects', { method: 'POST', body: JSON.stringify(payload) });
export const updateSubject = (subjectId, payload) =>
  apiFetch(`/subjects/${subjectId}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteSubject = (subjectId) =>
  apiFetch(`/subjects/${subjectId}`, { method: 'DELETE' });
export const enrollStudent = (subjectId, studentId) =>
  apiFetch('/subjects/enroll', { method: 'POST', body: JSON.stringify({ subjectId, studentId }) });