import Subject from './subject_model.js';
import User from '../users/user_model.js';

export const createSubject = async (subjectData) => {
  try {
    // Verificar si el código ya existe
    const existingSubject = await Subject.findOne({ code: subjectData.code });
    if (existingSubject) {
      throw new Error('El código de materia ya existe');
    }

    // Verificar que el profesor existe y es válido
    const teacher = await User.findById(subjectData.teacher);
    if (!teacher) {
      throw new Error('Profesor no encontrado');
    }
    if (teacher.role !== 'teacher') {
      throw new Error('El usuario no es un profesor');
    }

    // Crear la materia usando new + save (mismo patrón que usuarios)
    const newSubject = new Subject(subjectData);
    const savedSubject = await newSubject.save();

    // Hacer populate después de guardar
    const populated = await Subject.findById(savedSubject._id)
      .populate('teacher', 'name email role')
      .populate('students', 'name email studentId');

    return populated;
  } catch (error) {
    // Si es un error de validación de Mongoose, mejorar el mensaje
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message).join(', ');
      throw new Error(`Error de validación: ${messages}`);
    }
    // Si es un error de duplicado
    if (error.code === 11000) {
      throw new Error('El código de materia ya existe');
    }
    throw error;
  }
};

export const getAllSubjects = async () => {
    try {
        const subjects = await Subject.find({ isActive: true })
            .populate('teacher', 'name email department')
            .populate('students', 'name email studentId');
        return subjects;
    } catch (error) {
        throw error;
    }
};

export const getSubjectById = async (subjectId) => {
    try {
        const subject = await Subject.findById(subjectId)
            .populate('teacher', 'name email department')
            .populate('students', 'name email studentId');
        
        if (!subject) {
            throw new Error('Materia no encontrada');
        }
        return subject;
    } catch (error) {
        throw error;
    }
};

export const updateSubject = async (subjectId, updateData) => {
    try {
        // Si se actualiza el profesor, verificar que existe y es profesor
        if (updateData.teacher) {
            const teacher = await User.findById(updateData.teacher);
            if (!teacher || teacher.role !== 'teacher') {
                throw new Error('El usuario no es un profesor válido');
            }
        }

        const updatedSubject = await Subject.findByIdAndUpdate(
            subjectId,
            updateData,
            { new: true, runValidators: true }
        ).populate('teacher', 'name email department')
         .populate('students', 'name email studentId');

        if (!updatedSubject) {
            throw new Error('Materia no encontrada');
        }

        return updatedSubject;
    } catch (error) {
        throw error;
    }
};

export const deleteSubject = async (subjectId) => {
    try {
        const deletedSubject = await Subject.findByIdAndDelete(subjectId);
        if (!deletedSubject) {
            throw new Error('Materia no encontrada');
        }
        return { message: 'Materia eliminada correctamente' };
    } catch (error) {
        throw error;
    }
};

export const enrollStudent = async (subjectId, studentId) => {
    try {
        // Verificar que el estudiante existe
        const student = await User.findById(studentId);
        if (!student || student.role !== 'student') {
            throw new Error('Estudiante no válido');
        }

        // Verificar que la materia existe
        const subject = await Subject.findById(subjectId);
        if (!subject) {
            throw new Error('Materia no encontrada');
        }

        // Verificar que no esté ya inscrito
        if (subject.students.includes(studentId)) {
            throw new Error('El estudiante ya está inscrito en esta materia');
        }

        // Agregar estudiante a la materia
        subject.students.push(studentId);
        await subject.save();

        return { message: 'Estudiante inscrito correctamente' };
    } catch (error) {
        throw error;
    }
};