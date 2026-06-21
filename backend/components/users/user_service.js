import User from './user_model.js';
import bcrypt from 'bcrypt';

export const createUser = async (userData) => {
    try {
        // No permitir crear usuarios con rol admin
        if (userData.role === 'admin') {
            throw new Error('No se puede crear un usuario con rol de administrador');
        }

        // Verificar si el email ya existe
        const existingUser = await User.findOne({ email: userData.email });
        if (existingUser) {
            throw new Error('El email ya está registrado');
        }

        // Encriptar la contraseña
        const saltRounds = 10;
        const password = await bcrypt.hash(userData.password, saltRounds);

        // Crear el usuario
        const newUser = new User({
            ...userData,
            password
        });

        const savedUser = await newUser.save();
        
        // No devolver la contraseña
        const userResponse = savedUser.toObject();
        delete userResponse.password;
        
        return userResponse;
    } catch (error) {
        throw error;
    }
};

export const getUserById = async (userId) => {
    try {
        const user = await User.findById(userId).select('-password');
        if (!user) {
            throw new Error('Usuario no encontrado');
        }
        return user;
    } catch (error) {
        throw error;
    }
};

export const getAllUsers = async () => {
    try {
        const users = await User.find().select('-password');
        return users;
    } catch (error) {
        throw error;
    }
};

export const updateUser = async (userId, updateData) => {
    try {
        // Si se actualiza la contraseña, encriptarla
        if (updateData.password) {
            const saltRounds = 10;
            updateData.password = await bcrypt.hash(updateData.password, saltRounds);
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId, 
            updateData, 
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            throw new Error('Usuario no encontrado');
        }

        return updatedUser;
    } catch (error) {
        throw error;
    }
};

export const deleteUser = async (userId) => {
    try {
        const deletedUser = await User.findByIdAndDelete(userId);
        if (!deletedUser) {
            throw new Error('Usuario no encontrado');
        }
        return { message: 'Usuario eliminado correctamente' };
    } catch (error) {
        throw error;
    }
};

  