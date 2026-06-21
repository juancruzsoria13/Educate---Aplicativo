import express from 'express';
import * as subjectController from './subject_controller.js';
import { authenticate, authorize } from '../auth/auth_middleware.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Rutas de materias
router.post('/', authorize('teacher', 'admin'), subjectController.createSubject);           // POST /api/subjects (teacher/admin)
router.get('/', subjectController.getAllSubjects);           // GET /api/subjects (todos los autenticados)
router.get('/:id', subjectController.getSubjectById);        // GET /api/subjects/:id
router.put('/:id', authorize('teacher', 'admin'), subjectController.updateSubject);         // PUT /api/subjects/:id (teacher/admin)
router.delete('/:id', authorize('admin'), subjectController.deleteSubject);      // DELETE /api/subjects/:id (solo admin)

// Ruta especial para inscribir estudiantes
router.post('/enroll', authorize('student', 'admin'), subjectController.enrollStudent);     // POST /api/subjects/enroll (student/admin)

export default router;