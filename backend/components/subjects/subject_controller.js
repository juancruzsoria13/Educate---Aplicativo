import * as subjectService from './subject_service.js';

export const createSubject = async (req, res) => {
    try {
        const subjectData = req.body;
        const newSubject = await subjectService.createSubject(subjectData);
        
        res.status(201).json({
            success: true,
            message: 'Materia creada exitosamente',
            data: newSubject
        });
    } catch (error) {
        console.error('Error creando materia:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error al crear la materia',
            error: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

export const getAllSubjects = async (req, res) => {
    try {
        const subjects = await subjectService.getAllSubjects();
        
        res.status(200).json({
            success: true,
            count: subjects.length,
            data: subjects
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getSubjectById = async (req, res) => {
    try {
        const { id } = req.params;
        const subject = await subjectService.getSubjectById(id);
        
        res.status(200).json({
            success: true,
            data: subject
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const updateSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        const updatedSubject = await subjectService.updateSubject(id, updateData);
        
        res.status(200).json({
            success: true,
            message: 'Materia actualizada exitosamente',
            data: updatedSubject
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteSubject = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await subjectService.deleteSubject(id);
        
        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const enrollStudent = async (req, res) => {
    try {
        const { subjectId, studentId } = req.body;
        const result = await subjectService.enrollStudent(subjectId, studentId);
        
        res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};