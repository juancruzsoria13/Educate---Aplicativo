import * as userService from './user_service.js';

export const registerPublic = async (req, res) => {
    try {
        const userData = req.body;

        if (userData.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'No se puede registrar con rol de administrador'
            });
        }

        const newUser = await userService.createUser(userData);

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente',
            data: newUser
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const createUser = async (req, res) => {
    try {
        const userData = req.body;

        if (userData.role === 'admin') {
            return res.status(403).json({
                success: false,
                message: 'No se puede crear un usuario con rol de administrador'
            });
        }

        // Los profesores solo pueden crear estudiantes
        if (req.user.role === 'teacher' && userData.role !== 'student') {
            return res.status(403).json({
                success: false,
                message: 'Los profesores solo pueden crear estudiantes'
            });
        }

        const newUser = await userService.createUser(userData);

        res.status(201).json({
            success: true,
            message: 'Usuario creado exitosamente',
            data: newUser
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await userService.getUserById(id);
        
        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers();
        
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        const requesterRole = req.user.role;
        const requesterId = req.user.userId;

        // Estudiante: solo puede editar su propio perfil
        if (requesterRole === 'student' && requesterId !== id) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permisos para actualizar este usuario'
            });
        }

        // Profesor: solo puede editar estudiantes (no a sí mismo como restricción de rol ni a otros profes)
        if (requesterRole === 'teacher' && requesterId !== id) {
            const targetUser = await userService.getUserById(id);
            if (targetUser.role !== 'student') {
                return res.status(403).json({
                    success: false,
                    message: 'Los profesores solo pueden editar estudiantes'
                });
            }
        }

        // Solo admin puede cambiar roles
        if (updateData.role !== undefined && requesterRole !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Solo los administradores pueden cambiar los roles'
            });
        }

        const updatedUser = await userService.updateUser(id, updateData);

        res.status(200).json({
            success: true,
            message: 'Usuario actualizado exitosamente',
            data: updatedUser
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Profesor: solo puede eliminar estudiantes
        if (req.user.role === 'teacher') {
            const targetUser = await userService.getUserById(id);
            if (targetUser.role !== 'student') {
                return res.status(403).json({
                    success: false,
                    message: 'Los profesores solo pueden eliminar estudiantes'
                });
            }
        }

        const result = await userService.deleteUser(id);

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